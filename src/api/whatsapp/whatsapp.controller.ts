import { Controller, Post, Body, HttpCode, HttpStatus, NotFoundException, BadRequestException, Get, Req, UsePipes, Delete, Param, Put } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { SendMessageDto, WhatsappInitDto } from './dto/send-message.dto';
import { CustomValidationPipe } from 'src/common/pipes/validation.pipe';
import { WhatsappDto } from './dto/whatsapp.dto';

@Controller('whatsapp')
export class WhatsappController {
    constructor(private readonly whatsappService: WhatsappService) { }

    @Get('bot')
    async listBots(@Req() req: Request) {
        const user = (req as any).user;

        const listData = await this.whatsappService.findAllByUid(user?.uid);

        return {
            message: 'Data berhasil get data',
            content: listData
        };
    }

    @Get('bot/:id')
    async detail(@Param('id') id: string, @Req() req: Request) {
        try {
            const user = (req as any).user;
            const data = await this.whatsappService.findOne(id, user?.uid);
            return {
                message: 'Data detail retrieved successfully',
                content: data
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                statusCode: 400,
                message: 'Failed to get detail data',
                error: 'Bad Request',
                errors: [{ message: error.message }]
            });
        }
    }

    @Post('bot')
    @UsePipes(new CustomValidationPipe())
    async createBot(@Body() body: WhatsappDto, @Req() req: Request) {
        try {
            const user = (req as any).user;
            const data = await this.whatsappService.createBot(body, user.uid);
            return {
                message: 'Data created successfully',
                content: data
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                statusCode: 400,
                message: 'Failed to create data',
                error: 'Bad Request',
                errors: [{ message: error.message }]
            });
        }
    }

    @Delete('bot/:id')
    async delete(@Param('id') id: string) {
        try {
            await this.whatsappService.delete(id);
            return {
                message: 'Data deleted successfully'
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                statusCode: 400,
                message: 'Failed to delete data',
                error: 'Bad Request',
                errors: [{ message: error.message }]
            });
        }
    }

    @Put('bot/:id')
    @UsePipes(new CustomValidationPipe())
    async update(@Param('id') id: string, @Body() body: WhatsappDto) {
        try {
            const data = await this.whatsappService.update(id, body);
            return {
                message: 'Data updated successfully',
                content: data
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                statusCode: 400,
                message: 'Failed to update data',
                error: 'Bad Request',
                errors: [{ message: error.message }]
            });
        }
    }

    // @Post('send-template')
    // @HttpCode(HttpStatus.OK)
    // async sendTemplate(@Body() sendTemplateDto: SendTemplateDto) {
    //     return this.whatsappService.sendTemplate(
    //         sendTemplateDto.to,
    //         sendTemplateDto.templateData
    //     );
    // }

    @Post('init')
    @HttpCode(HttpStatus.OK)
    async startSession(@Body() whatsappInitDto: WhatsappInitDto) {
        try {
            await this.whatsappService.initSession(whatsappInitDto.sessionId);
            return {
                message: 'QR sent to terminal, scan now'
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                statusCode: 400,
                message: 'Failed to create data',
                error: 'Bad Request',
                errors: [{ message: error.message }]
            });
        }

    }

    @Post('send')
    async sendMessage(@Body() sendMessageDto: SendMessageDto) {
        const client = this.whatsappService.getClient(sendMessageDto.sessionId);
        if (!client) throw new NotFoundException('Session not found');

        await client.sendMessage(sendMessageDto.to + '@s.whatsapp.net', { text: sendMessageDto.message });
        return { status: 'Message sent' };
    }

    @Get('list-sessions')
    @HttpCode(HttpStatus.OK)
    async listSession() {
        try {
            const listData = await this.whatsappService.listSessions();
            return {
                message: 'Data berhasil get list whatsapp sessions',
                content: listData
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                statusCode: 400,
                message: 'Failed to get data',
                error: 'Bad Request',
                errors: [{ message: error.message }]
            });
        }

    }
}
