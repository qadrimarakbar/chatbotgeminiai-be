import { IsNotEmpty, IsString } from 'class-validator';

export class RequestSessionDto {
    @IsString({ message: 'sessionId must be a string' })
    @IsNotEmpty({ message: 'sessionId is required' })
    sessionId: string;
}
