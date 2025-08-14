import { forwardRef, Module } from '@nestjs/common';
import { WhatsappModule } from '../whatsapp/whatsapp.module';
import { WebhookController } from './webhook.controller';

@Module({
    imports: [
        forwardRef(() => WhatsappModule),
    ],
    controllers: [WebhookController],
    providers: []
})
export class WebhookModule { }
