import {
    IsNotEmpty,
    IsString,
    MinLength,
    IsOptional,
    IsIn,
    Matches,
    IsInt
} from 'class-validator';

export class WhatsappDto {
    @IsNotEmpty({ message: 'Name is required' })
    @IsString({ message: 'Name must be a string' })
    @MinLength(3, { message: 'Name must be at least 3 characters long' })
    name: string;

    @IsIn([true, false, 1, 0], {
        message: 'Status development is wrong'
    })
    isDevelopment: boolean = true;

    @IsOptional()
    @IsString({ message: 'Debug phone must be a string' })
    @Matches(/^628\d{7,}$/, {
        message: 'Debug phone must start with 628 and be at least 10 digits long'
    })
    debugPhone: string | null = null;

    @IsOptional()
    @IsInt({ message: 'geminiId must be an integer' })
    geminiId?: number;
}

export class ResponseBotDto {
    type: string;
    message: string;
}

export class StatusSendWa {
    success: boolean;
    error?: string;
}