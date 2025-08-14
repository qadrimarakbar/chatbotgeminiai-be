import { IsNotEmpty, IsString, IsOptional, IsNumber } from 'class-validator';

export class GeminiChatDto {

    @IsNumber({}, { message: 'Gemini ID must be a number' })
    @IsNotEmpty({ message: 'Gemini ID is required' })
    geminiId: number;

    @IsString({ message: 'sessionChat must be a string' })
    @IsNotEmpty({ message: 'sessionChat is required' })
    sessionChat: string;

    @IsString({ message: 'Prompt must be a string' })
    @IsNotEmpty({ message: 'Prompt is required' })
    prompt: string;
}
