import { Controller, Get, Post, Body, Req, UsePipes, BadRequestException, Param, Put, Delete } from '@nestjs/common';
import { Request } from 'express';
import { GeminiaiService } from './geminiai.service';
import { GeminiDto } from './dto/gemini.dto';
import { GeminiChatDto } from './dto/gemini-chat.dto';
import { CustomValidationPipe } from '../../common/pipes/validation.pipe';

@Controller('geminiai')
export class GeminiaiController {
    constructor(private readonly geminiaiService: GeminiaiService) { }

    @Get()
    async getData(@Req() req: Request) {
        const user = (req as any).user;

        const listData = await this.geminiaiService.findAllByUid(user?.uid);

        return {
            message: 'Data berhasil get data GeminiAI',
            content: listData
        };
    }

    @Post()
    @UsePipes(new CustomValidationPipe())
    async create(
        @Body() body: GeminiDto,
        @Req() req: Request
    ) {
        try {
            const user = (req as any).user;
            const data = await this.geminiaiService.create(body, user.uid);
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

    @Put(':id')
    @UsePipes(new CustomValidationPipe())
    async update(@Param('id') id: string, @Body() body: GeminiDto) {
        try {
            const data = await this.geminiaiService.update(id, body);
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

    @Delete(':id')
    async delete(@Param('id') id: string) {
        try {
            await this.geminiaiService.delete(id);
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

    @Get(':id/chats')
    async getChatHistory(@Param('id') id: string, @Req() req: Request) {
        try {
            const user = (req as any).user;
            const chats = await this.geminiaiService.getChatHistory(Number(id), user?.uid);
            return {
                message: 'Chat history retrieved successfully',
                content: chats
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                statusCode: 400,
                message: 'Failed to get chat history',
                error: 'Bad Request',
                errors: [{ message: error.message }]
            });
        }
    }

    @Post('response')
    @UsePipes(new CustomValidationPipe())
    async getGeminiResponse(@Body() body: GeminiChatDto) {
        try {
            const response = await this.geminiaiService.generateResponse(
                Number(body.geminiId),
                body.sessionChat,
                body.prompt
            );

            return {
                message: 'Response generated successfully',
                content: response
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                statusCode: 400,
                message: 'Failed to generate response',
                error: 'Bad Request',
                errors: [{ message: error.message }]
            });
        }
    }

    @Get(':id')
    async getDetail(@Param('id') id: string, @Req() req: Request) {
        try {
            const user = (req as any).user;
            const data = await this.geminiaiService.findOne(id, user?.uid);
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
}
