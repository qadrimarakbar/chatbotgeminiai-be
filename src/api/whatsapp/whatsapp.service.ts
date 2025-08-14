import {
    Injectable,
    Inject,
    forwardRef,
    Logger,
    BadRequestException
} from '@nestjs/common';
import makeWASocket, {
    WASocket,
    useMultiFileAuthState,
    DisconnectReason
} from '@whiskeysockets/baileys';
import * as fs from 'fs/promises';
import * as path from 'path';
import { existsSync } from 'fs';
import { WhatsappGateway } from './whatsapp.gateway';
import { WhatsappDto } from './dto/whatsapp.dto';
import { WhatsappEntity } from './entities/whatsapp.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { generateFolderName } from 'src/common/helpers/generate-folder-name.helper';
import pino from 'pino';
import { GeminiEntity } from '../geminiai/entities/gemini.entity';
import { handleIncomingMessages } from './whatsapp.handlers';
import { GeminiaiService } from '../geminiai/geminiai.service';

@Injectable()
export class WhatsappService {
    private readonly logger = new Logger(WhatsappService.name);
    private sessions: Map<string, WASocket> = new Map();

    constructor(
        @Inject(forwardRef(() => WhatsappGateway))
        private readonly gateway: WhatsappGateway,

        @Inject(forwardRef(() => GeminiaiService))
        private readonly geminiaiService: GeminiaiService,

        @InjectRepository(WhatsappEntity)
        private whatsappRepository: Repository<WhatsappEntity>,

        @InjectRepository(GeminiEntity)
        private geminiaiRepository: Repository<GeminiEntity>,
    ) { }

    async onModuleInit() {
        await this.bootstrapSessionsFromFolder();
    }

    private getSessionDir(sessionId: string): string {
        return path.join(process.cwd(), 'whatsapp-sessions', sessionId);
    }

    private getSessionsBaseDir(): string {
        return path.join(process.cwd(), 'whatsapp-sessions');
    }

    /**
   * Baca semua folder dalam whatsapp-sessions/ dan jalankan initSession untuk masing-masing
   */
    private async bootstrapSessionsFromFolder() {
        const baseDir = this.getSessionsBaseDir();

        if (!existsSync(baseDir)) {
            this.logger.warn(`📂 Folder sessions belum dibuat: ${baseDir}`);
            return;
        }

        try {
            const entries = await fs.readdir(baseDir, { withFileTypes: true });
            const sessionFolders = entries.filter(entry => entry.isDirectory()).map(entry => entry.name);

            for (const sessionId of sessionFolders) {
                try {
                    await this.initSession(sessionId);
                } catch (err) {
                    this.logger.error(`❌ Gagal init session ${sessionId}: ${err.message}`);
                }
            }
        } catch (err) {
            this.logger.error(`❌ Gagal membaca folder sessions: ${err.message}`);
        }
    }

    async initSession(sessionId: string): Promise<void> {

        if (this.sessions.has(sessionId)) {
            this.logger.warn(`⚠️ [${sessionId}] Session already exists.`);
            return;
        }

        const sessionPath = this.getSessionDir(sessionId);
        await fs.mkdir(sessionPath, { recursive: true });

        const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

        const sock = makeWASocket({
            auth: state,
            printQRInTerminal: false,
            browser: ['Chrome', 'Ubuntu', '20.04'],
            logger: pino({ level: 'warn' })
        });

        sock.ev.on('connection.update', (update) => {
            const { connection, lastDisconnect, qr } = update;
            if (connection === 'open') {
                this.logger.log(`✅ [${sessionId}] WhatsApp connected.`);
                this.gateway.emitStatus(sessionId, null, 'connected');
            }
            else if (connection === 'close') {
                const shouldReconnect = (lastDisconnect?.error as any)?.output?.statusCode !== DisconnectReason.loggedOut;
                this.logger.warn(`❌ [${sessionId}] WhatsApp disconnected. Reconnect: ${shouldReconnect}`);
                this.sessions.delete(sessionId);
                if (shouldReconnect) {
                    this.initSession(sessionId);
                }
                else {
                    this.removeSession(sessionId);
                    this.gateway.emitStatus(sessionId, null, 'disconnected');
                }
            } else if (qr) {
                // Emit to frontend via WebSocket
                this.gateway.emitStatus(sessionId, qr);
                this.logger.debug(`📲 [${sessionId}] Scan QR code`);

                // Timeout untuk hapus session jika tidak segera di-scan
                setTimeout(async () => {
                    // Jika masih belum terkoneksi setelah timeout
                    const stillExists = this.sessions.has(sessionId);
                    const notConnected = !this.sessions.get(sessionId)?.user;

                    if (stillExists && notConnected) {
                        this.logger.warn(`⌛ [${sessionId}] QR expired. Cleaning up session.`);
                        await this.logoutSession(sessionId);
                    }
                }, 1 * 60 * 1000); // 1 menit

            }
        });

        sock.ev.on('creds.update', saveCreds);
        sock.ev.on('messages.upsert', async (mData) => {
            await handleIncomingMessages(
                mData,
                sock,
                sessionId,
                this.logger,
                this.whatsappRepository,
                this.geminiaiService
            );
        });

        this.sessions.set(sessionId, sock);
    }

    getClient(sessionId: string): WASocket | undefined {
        return this.sessions.get(sessionId);
    }

    async logoutSession(sessionId: string): Promise<void> {
        const client = this.sessions.get(sessionId);
        if (client) {
            await client.logout();
            this.sessions.delete(sessionId);
        }
    }

    async removeSession(sessionId: string): Promise<void> {
        const client = this.sessions.get(sessionId);
        if (client) {
            await client.logout();
            this.sessions.delete(sessionId);
        }

        const sessionPath = this.getSessionDir(sessionId);
        await fs.rm(sessionPath, { recursive: true, force: true });
        this.logger.log(`🧹 Session ${sessionId} removed`);
    }

    async listSessions(): Promise<string[]> {
        const sessionRoot = path.join(process.cwd(), 'whatsapp-sessions');
        try {
            return await fs.readdir(sessionRoot);
        } catch {
            return [];
        }
    }

    // CRUD:
    async createBot(whatsappDto: WhatsappDto, uid: string): Promise<WhatsappEntity> {
        const data = this.whatsappRepository.create({
            ...whatsappDto,
            uid: uid,
            session: generateFolderName(uid)
        });
        return await this.whatsappRepository.save(data);
    }

    async findAllByUid(uid: string): Promise<WhatsappEntity[]> {
        return await this.whatsappRepository.find({
            select: ['id', 'uid', 'name', 'session', 'updatedAt'],
            where: { uid },
            order: { createdAt: 'ASC' }
        });
    }

    async delete(id: string) {
        const del = await this.whatsappRepository.findOne({ where: { id: Number(id) } });
        if (!del) {
            throw new BadRequestException('Data not found');
        }

        // remove session wa
        this.removeSession(del.session);

        return await this.whatsappRepository.remove(del);
    }

    async update(id: string, data: WhatsappDto) {
        const up = await this.whatsappRepository.findOne({ where: { id: Number(id) } });
        if (!up) {
            throw new BadRequestException('Data not found');
        }

        // Handle relasi gemini secara eksplisit
        if (data.geminiId !== undefined) {
            if (data.geminiId === null) {
                up.gemini = null as any; // Allow assigning null if the relation is nullable in the entity definition
            } else {
                const gemini = await this.geminiaiRepository.findOne({ where: { id: data.geminiId } });
                if (!gemini) {
                    throw new BadRequestException(`Gemini with id ${data.geminiId} not found`);
                }
                up.gemini = gemini;
            }
        }

        // Update properti
        up.name = data.name;
        up.isDevelopment = data.isDevelopment;
        up.debugPhone = data.debugPhone;

        return await this.whatsappRepository.save(up);
    }

    async findOne(id: string, uid: string): Promise<WhatsappEntity> {

        const data = await this.whatsappRepository
            .createQueryBuilder('whatsapp')
            .leftJoinAndSelect('whatsapp.gemini', 'gemini')
            .where('whatsapp.id = :id AND whatsapp.uid = :uid', { id: Number(id), uid })
            .select([
                'whatsapp',            // semua kolom dari whatsapp
                'gemini.id',           // hanya kolom id dari gemini
                'gemini.name'          // dan name dari gemini
            ])
            .getOne();

        if (!data) {
            throw new BadRequestException('Data not found');
        }

        return data;
    }
}
