import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GeminiaiController } from './geminiai.controller';
import { GeminiaiService } from './geminiai.service';
import { GeminiEntity } from './entities/gemini.entity';
import { GeminiChatEntity } from './entities/gemini-chat.entity';
import { GeminiaiGateway } from './geminiai.gateway';

@Module({
    imports: [TypeOrmModule.forFeature([GeminiEntity, GeminiChatEntity])],
    controllers: [GeminiaiController],
    providers: [GeminiaiService, GeminiaiGateway],
    exports: [GeminiaiService],
})
export class GeminiaiModule { }
