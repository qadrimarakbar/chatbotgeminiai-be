import { WASocket, proto } from '@whiskeysockets/baileys';
import { Logger } from '@nestjs/common';
import { ResponseBotDto, StatusSendWa } from './dto/whatsapp.dto';
import { Repository } from 'typeorm';
import { WhatsappEntity } from './entities/whatsapp.entity';
import { GeminiaiService } from '../geminiai/geminiai.service';

class GetResponseMessageModel {
    response: string | null;
}
/**
 * Fungsi untuk menangani pesan masuk dari event 'messages.upsert'
 */
export async function handleIncomingMessages(
    m: any,
    sock: WASocket,
    sessionId: string,
    logger: Logger,
    whatsappRepository: Repository<WhatsappEntity>,
    geminiaiService: GeminiaiService
) {
    if (m.type !== 'notify') return;

    const data: WhatsappEntity | null = await whatsappRepository
        .createQueryBuilder('whatsapp')
        .leftJoinAndSelect('whatsapp.gemini', 'gemini')
        .where('whatsapp.session = :session', { session: sessionId })
        .select([
            'whatsapp.id',
            'whatsapp.session',
            'whatsapp.isDevelopment',
            'whatsapp.debugPhone',
            'gemini.id',
            'gemini.name'
        ])
        .getOne();

    if (!data) return;

    // logger.log(data)

    if (data.isDevelopment && !data.debugPhone) {
        logger.warn('Comming message on development mode, but debug phone is null!');
        return;
    }

    for (const msg of m.messages) {
        if (!msg.message || msg.key.fromMe) continue; // skip pesan dari kita sendiri

        const sender = data.isDevelopment ? data.debugPhone : msg.key.remoteJid;
        const resBot: ResponseBotDto | null = await extractMessageText(
            msg.message,
            data,
            geminiaiService
        );

        // logger.debug(resBot);

        if (resBot && resBot.message) {
            const isSend: StatusSendWa = await sendWaMessage(sock, sender, resBot.message);
            if (isSend.error) {
                logger.error(sender + ' | ' + isSend.error);
            }
        }
    }
}

export async function sendWaMessage(
    sock: WASocket,
    phone: string,
    message: string,
): Promise<StatusSendWa> {
    const jid = phone + '@s.whatsapp.net';

    try {
        const result = await sock.onWhatsApp(phone); // Cek apakah nomor terdaftar di WhatsApp

        if (!result || result.length === 0 || !result[0].exists) {
            return { success: false, error: 'Nomor tidak terdaftar di WhatsApp' };
        }

        await sock.sendMessage(jid, { text: message });
        return { success: true };
    } catch (err) {
        return { success: false, error: err.message };
    }
}

/**
 * Fungsi untuk mengekstrak isi pesan teks dari berbagai tipe pesan
 */
async function extractMessageText(
    message: proto.IMessage,
    waData: WhatsappEntity,
    geminiaiService: GeminiaiService
): Promise<ResponseBotDto | null> {

    // handle conversation
    if (message.conversation) {
        const resMessage = await getResponseMessage(message.conversation, waData, geminiaiService);
        if (resMessage && resMessage.response) {
            return {
                type: 'text',
                message: resMessage.response
            };
        }
    }

    // handle extendedTextMessage
    if (message.extendedTextMessage?.text) {
        const resMessage: GetResponseMessageModel = await getResponseMessage(message.extendedTextMessage.text, waData, geminiaiService);
        if (resMessage && resMessage.response) {
            return {
                type: 'extendedText',
                message: resMessage.response
            };
        }
    }

    // if (message.imageMessage?.caption) {
    //     return { type: 'image', message: message.imageMessage.caption };
    // }

    // if (message.videoMessage?.caption) {
    //     return { type: 'video', message: message.videoMessage.caption };
    // }

    // return { type: 'unknown', message: '[Tipe pesan tidak dikenali]' };

    return null;
}

async function getResponseMessage(
    message: string,
    waData: WhatsappEntity,
    geminiaiService: GeminiaiService
): Promise<GetResponseMessageModel> {

    if (message.trim() == '') return { response: null };

    // auto reply with keyword

    // auto reply with gemini
    if (waData.gemini) {
        return await geminiaiService.generateResponse(
            waData.gemini.id,
            waData.session,
            message
        )
    }

    return { response: null };
}
