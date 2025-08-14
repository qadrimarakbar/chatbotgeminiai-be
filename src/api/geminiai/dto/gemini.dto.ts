import { IsNotEmpty, IsNumber, IsString, MinLength } from 'class-validator';

export class GeminiDto {
    @IsNotEmpty({ message: 'Name is required' })
    @IsString({ message: 'Name must be a string' })
    @MinLength(5, { message: 'Name must be at least 5 characters long' })
    name: string;

    @IsString({ message: 'Instruction must be a string' })
    instruction: string = '';

    @IsNumber({}, { message: 'Load historical must be a number' })
    loadHistorical: number = 5;

    @IsString({ message: 'model must be a string' })
    model: string = 'gemini-1.5-flash';

    @IsString({ message: 'apiKey must be a string' })
    apiKey: string = '';
}
