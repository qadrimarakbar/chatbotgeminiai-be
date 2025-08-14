import { Injectable, OnModuleInit, Logger, HttpException, HttpStatus } from '@nestjs/common';
import makeWASocket, {
    DisconnectReason,
    useMultiFileAuthState,
    WASocket,
    makeInMemoryStore,
    delay,
    proto,
} from '@whiskeysockets/baileys';
import * as QRCode from 'qrcode-terminal';
import { join } from 'path';
import { promises as fsPromises } from 'fs';

@Injectable()
export class WhatsappServiceExample implements OnModuleInit {
    private client: WASocket;
    private store = makeInMemoryStore({});
    private readonly logger = new Logger(WhatsappServiceExample.name);
    private isConnected = false;
    private connectionRetries = 0;
    private readonly MAX_RETRIES = 5;

    async onModuleInit() {
        await this.connect();
    }

    private async connect() {
        try {
            const sessionDir = await this.initSessionDirectory();
            this.logger.log('Initializing WhatsApp connection...');
            const { state, saveCreds } = await useMultiFileAuthState(sessionDir);

            this.client = makeWASocket({
                printQRInTerminal: true, // Enable QR print for initial setup
                auth: state,
                markOnlineOnConnect: false,
                // Menggunakan browser yang umum untuk menghindari banned
                browser: ['Chrome (Linux)', '', ''],
                // Tambahan konfigurasi untuk stabilitas
                connectTimeoutMs: 60_000,
                keepAliveIntervalMs: 30_000,
                retryRequestDelayMs: 1000,
            });

            this.store.bind(this.client.ev);

            // Handle connection events
            this.client.ev.on('connection.update', async (update) => {
                const { connection, lastDisconnect, qr } = update;

                if (qr) {
                    this.logger.log('QR Code received, scan to authenticate');
                    QRCode.generate(qr, { small: true });
                }

                if (connection === 'close') {
                    this.isConnected = false;
                    const shouldReconnect =
                        (lastDisconnect?.error as any)?.output?.statusCode !==
                        DisconnectReason.loggedOut;

                    if (shouldReconnect && this.connectionRetries < this.MAX_RETRIES) {
                        this.connectionRetries++;
                        this.logger.warn(`Connection closed. Attempting to reconnect... (Attempt ${this.connectionRetries}/${this.MAX_RETRIES})`);
                        await delay(5000); // Wait 5 seconds before reconnecting
                        await this.connect();
                    } else if (this.connectionRetries >= this.MAX_RETRIES) {
                        this.logger.error('Max reconnection attempts reached');
                        await this.cleanupStaleSession();
                    }
                } else if (connection === 'open') {
                    this.isConnected = true;
                    this.connectionRetries = 0;
                    this.logger.log('WhatsApp connection established');
                    this.connectionRetries = 0; // Reset retry count on successful connection
                }
            });

            // Handle messages
            this.client.ev.on('messages.upsert', async (m) => {
                if (m.type === 'notify') {
                    for (const msg of m.messages) {
                        if (!msg.key.fromMe) {
                            this.handleIncomingMessage(msg);
                        }
                    }
                }
            });

            // Save credentials when updated
            this.client.ev.on('creds.update', saveCreds);
        } catch (error) {
            this.logger.error('Error connecting to WhatsApp:', error);
            throw new HttpException(
                'Failed to initialize WhatsApp connection',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    private async handleIncomingMessage(msg: proto.IWebMessageInfo) {
        try {
            const messageContent = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
            if (messageContent) {
                this.logger.debug(`Received message: ${messageContent}`);
                // Handle incoming message logic here
            }
        } catch (error) {
            this.logger.error('Error handling incoming message:', error);
        }
    }

    private validatePhoneNumber(phoneNumber: string): string {
        // Remove any non-numeric characters
        const cleaned = phoneNumber.replace(/\D/g, '');
        // Ensure the number starts with the country code
        if (!cleaned.startsWith('62')) {
            throw new HttpException(
                'Phone number must start with country code (62)',
                HttpStatus.BAD_REQUEST
            );
        }
        return cleaned + '@s.whatsapp.net';
    }

    async sendMessage(to: string, message: string) {
        try {
            if (!this.isConnected) {
                throw new HttpException(
                    'WhatsApp client is not connected',
                    HttpStatus.SERVICE_UNAVAILABLE
                );
            }

            const formattedNumber = this.validatePhoneNumber(to);
            await this.client.sendMessage(formattedNumber, { text: message });

            return {
                success: true,
                message: 'Message sent successfully',
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            this.logger.error('Error sending message:', error);
            throw new HttpException(
                error.message || 'Failed to send message',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    async sendTemplate(to: string, templateData: any) {
        try {
            if (!this.isConnected) {
                throw new HttpException(
                    'WhatsApp client is not connected',
                    HttpStatus.SERVICE_UNAVAILABLE
                );
            }

            const formattedNumber = this.validatePhoneNumber(to);
            await this.client.sendMessage(formattedNumber, templateData);

            return {
                success: true,
                message: 'Template message sent successfully',
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            this.logger.error('Error sending template:', error);
            throw new HttpException(
                error.message || 'Failed to send template message',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    private async initSessionDirectory(): Promise<string> {
        const sessionDir = join(process.cwd(), 'whatsapp-sessions');
        try {
            await fsPromises.access(sessionDir);
        } catch {
            // Directory doesn't exist, create it
            await fsPromises.mkdir(sessionDir, { recursive: true });
            this.logger.log('Created WhatsApp sessions directory');
        }
        return sessionDir;
    }

    private async cleanupStaleSession() {
        const sessionDir = await this.initSessionDirectory();
        try {
            if (this.connectionRetries >= this.MAX_RETRIES) {
                const credFile = join(sessionDir, 'creds.json');
                try {
                    await fsPromises.unlink(credFile);
                    this.logger.warn('Removed stale session credentials');
                    this.connectionRetries = 0; // Reset retry counter
                } catch (err) {
                    this.logger.error('Error removing stale session:', err);
                }
            }
        } catch (error) {
            this.logger.error('Error during session cleanup:', error);
        }
    }
}
