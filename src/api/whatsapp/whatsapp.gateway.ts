import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect,
    SubscribeMessage,
    MessageBody
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Inject, forwardRef, Logger } from '@nestjs/common';
import { RequestSessionDto } from './dto/request-session.dto';
import { admin } from '../../firebase/firebase-admin';
import { WhatsappService } from './whatsapp.service';

@WebSocketGateway({
    cors: {
        origin: '*',
    },
    namespace: '/whatsapp'
})
export class WhatsappGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(WhatsappGateway.name);

    constructor(
        @Inject(forwardRef(() => WhatsappService))
        private readonly whatsappService: WhatsappService,
    ) { }

    afterInit(server: Server) {
        this.logger.log('WebSocket Gateway initialized');
    }

    async handleConnection(client: Socket) {
        const token = client.handshake.auth.token;

        if (!token) {
            client.disconnect();
            console.log('No token provided');
            this.logger.debug(`🔴 No token provided: ${client.id}`);
        }

        try {
            const decodedToken = await admin.auth().verifyIdToken(token);
            // Simpan user ke socket (bisa dipakai nanti)
            (client as any).user = decodedToken;
            this.logger.debug(`🟢 Client connected: ${decodedToken.uid}`);
        } catch (error) {
            client.disconnect();
            this.logger.debug(`🔴 Invalid token auth: ${client.id}`);
        }
    }

    handleDisconnect(client: Socket) {
        this.logger.debug(`🔴 Client disconnected: ${client.id}`);
    }

    // Kirim status/QR ke frontend
    emitStatus(sessionId: string, qr: string | null, status: string | null = null) {
        this.server.emit('onSession/' + sessionId, {
            sessionId,
            qr,
            status
        });
        this.logger.debug(`Send status ${sessionId}`)
    }

    @SubscribeMessage('requestSession')
    async requestSession(@MessageBody() data: RequestSessionDto): Promise<void> {
        try {
            this.logger.debug(`requestSession ${data.sessionId}`);
            await this.whatsappService.initSession(data.sessionId);
        }
        catch (error) {
            this.logger.error(error.message || 'An error occurred while processing your request.');
        }
    }

    @SubscribeMessage('statusSession')
    async statusSession(@MessageBody() data: RequestSessionDto): Promise<void> {
        try {
            const client = this.whatsappService.getClient(data.sessionId);
            let status: 'connected' | 'disconnected' | 'not_found';

            if (!client) {
                status = 'not_found';
            } else if (client?.user) {
                status = 'connected';
            } else {
                status = 'disconnected';
            }

            // this.logger.debug(client)
            this.emitStatus(data.sessionId, null, status);
        }
        catch (error) {
            this.logger.error(error.message || 'An error occurred while processing your request.');
        }
    }

    @SubscribeMessage('requestRemove')
    async requestRemove(@MessageBody() data: RequestSessionDto): Promise<void> {
        try {
            this.logger.debug(`requestRemove ${data.sessionId}`);
            await this.whatsappService.logoutSession(data.sessionId);
        }
        catch (error) {
            this.logger.error(error.message || 'An error occurred while processing your request.');
        }
    }
}
