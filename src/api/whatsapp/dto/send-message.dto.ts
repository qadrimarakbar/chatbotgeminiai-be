import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class WhatsappInitDto {
    @IsNotEmpty({ message: 'sessionId is required' })
    @IsString({ message: 'sessionId must be a string' })
    sessionId: string;
}

export class SendMessageDto {

    @Matches(/^628\d{7,}$/, {
        message: 'to must start with 628 and be at least 10 digits long'
    })
    @IsNotEmpty({ message: 'to is required' })
    to: string;

    @IsString({ message: 'message must be a string' })
    @IsNotEmpty({ message: 'message is required' })
    message: string;

    @IsString({ message: 'sessionId must be a string' })
    @IsNotEmpty({ message: 'sessionId is required' })
    sessionId: string;
}

// export class SendTemplateDto {
//     to: string;
//     templateData: {
//         template: string;
//         language: {
//             code: string;
//         };
//         components?: Array<{
//             type: string;
//             parameters: Array<{
//                 type: string;
//                 text?: string;
//                 image?: {
//                     link: string;
//                 };
//             }>;
//         }>;
//     };
// }
