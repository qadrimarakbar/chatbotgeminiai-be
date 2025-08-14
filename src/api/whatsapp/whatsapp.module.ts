import { forwardRef, Module } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { WhatsappController } from './whatsapp.controller';
import { WhatsappGateway } from './whatsapp.gateway';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WhatsappEntity } from './entities/whatsapp.entity';
import { GeminiEntity } from '../geminiai/entities/gemini.entity';
import { GeminiaiModule } from '../geminiai/geminiai.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([WhatsappEntity, GeminiEntity]),
        forwardRef(() => GeminiaiModule),
    ],
    controllers: [WhatsappController],
    providers: [WhatsappService, WhatsappGateway],
    exports: [WhatsappService],
})
export class WhatsappModule { }
