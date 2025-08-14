import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    MessageBody,
    ConnectedSocket,
    OnGatewayConnection,
    OnGatewayDisconnect
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { admin } from '../../firebase/firebase-admin';
import { GeminiaiService } from './geminiai.service';
import { GeminiChatDto } from './dto/gemini-chat.dto';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
    cors: {
        origin: '*',
    },
    namespace: '/gemini'
})
export class GeminiaiGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(GeminiaiGateway.name);

    constructor(private readonly geminiaiService: GeminiaiService) { }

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

    @SubscribeMessage('sendMessage')
    async handleMessage(@MessageBody() data: GeminiChatDto, @ConnectedSocket() client: Socket): Promise<void> {

        try {
            const geminiaiRes = await this.geminiaiService.generateResponse(
                data.geminiId,
                data.sessionChat,
                data.prompt
            );

            this.server.emit('sendMessageResponse/' + data.sessionChat, {
                message: geminiaiRes.response
            });
        }
        catch (error) {
            this.logger.error(error.message || 'An error occurred while processing your request.');
        }

    }
}
