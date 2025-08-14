import { Controller, Post, Body, Inject, forwardRef, NotFoundException } from '@nestjs/common';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { SendMessageDto } from '../whatsapp/dto/send-message.dto';


@Controller('webhook')
export class WebhookController {
    constructor(
        @Inject(forwardRef(() => WhatsappService))
        private readonly whatsappService: WhatsappService,
    ) { }

    @Post('sendwa')
    async sendMessage(@Body() sendMessageDto: SendMessageDto) {
        const client = this.whatsappService.getClient(sendMessageDto.sessionId);
        if (!client) throw new NotFoundException('Session not found or inactive');

        const result = await client.onWhatsApp(sendMessageDto.to); // Cek apakah nomor terdaftar di WhatsApp
        if (!result || result.length === 0 || !result[0].exists) {
            throw new NotFoundException('Number not registered on WhatsApp');
        }

        const isSend = await client.sendMessage(sendMessageDto.to + '@s.whatsapp.net', { text: sendMessageDto.message });
        return { isSend: isSend };
    }

}
