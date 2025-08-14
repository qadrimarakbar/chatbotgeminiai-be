import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GeminiEntity } from './entities/gemini.entity';
import { GeminiChatEntity } from './entities/gemini-chat.entity';
import { GeminiDto } from './dto/gemini.dto';
import { GoogleGenerativeAI, GenerationConfig, SchemaType, FunctionDeclaration, FunctionCall } from '@google/generative-ai';

@Injectable()
export class GeminiaiService {
    private genAI: GoogleGenerativeAI;

    private readonly logger = new Logger(GeminiaiService.name);

    constructor(
        @InjectRepository(GeminiEntity)
        private geminiaiRepository: Repository<GeminiEntity>,
        @InjectRepository(GeminiChatEntity)
        private geminiChatRepository: Repository<GeminiChatEntity>,
    ) {

    }

    async create(createGeminiDto: GeminiDto, uid: string): Promise<GeminiEntity> {
        const instruction = this.geminiaiRepository.create({
            ...createGeminiDto,
            uid: uid
        });
        return await this.geminiaiRepository.save(instruction);
    }

    async findAllByUid(uid: string): Promise<GeminiEntity[]> {
        return await this.geminiaiRepository.find({
            select: ['id', 'name', 'updatedAt'],
            where: { uid },
            order: { createdAt: 'ASC' }
        });
    }

    async update(id: string, data: GeminiDto) {
        const instruction = await this.geminiaiRepository.findOne({ where: { id: Number(id) } });
        if (!instruction) {
            throw new BadRequestException('Data not found');
        }

        return await this.geminiaiRepository.save({
            ...instruction,
            ...data
        });
    }

    async delete(id: string) {
        const instruction = await this.geminiaiRepository.findOne({ where: { id: Number(id) } });
        if (!instruction) {
            throw new BadRequestException('Data not found');
        }

        return await this.geminiaiRepository.remove(instruction);
    }

    async getChatHistory(geminiId: number, sessionChat: string): Promise<GeminiChatEntity[]> {
        return await this.geminiChatRepository.find({
            where: { geminiId, sessionChat },
            order: { createdAt: 'DESC' }
        });
    }

    async generateResponse(
        geminiId: number,
        sessionChat: string,
        prompt: string
    ): Promise<{ response: string }> {
        try {

            // First get the instruction
            const gemini = await this.geminiaiRepository.findOne({ where: { id: geminiId } });
            if (!gemini) {
                throw new BadRequestException('geminiId data not found');
            }

            // Initialize the Gemini AI client
            this.genAI = new GoogleGenerativeAI(gemini.apiKey);

            const chatHistorical = gemini.loadHistorical || 5;

            // Get recent chat history (default last 5 messages)
            const chatHistory = await this.geminiChatRepository.find({
                where: { geminiId, sessionChat },
                order: { createdAt: 'DESC' },
                take: chatHistorical
            });

            // chatHistory.forEach(chat => {
            //     console.log(`Chat ID: ${chat.id}`);
            // });

            // Prepare conversation contents
            const contents = [
                // Start with system instruction
                {
                    role: "user",
                    parts: [{ text: gemini.instruction }]
                }
            ];

            // Add chat history in chronological order (oldest first)
            chatHistory.reverse().forEach(chat => {
                contents.push(
                    {
                        role: "user",
                        parts: [{ text: chat.prompt }]
                    },
                    {
                        role: "model",
                        parts: [{ text: chat.response }]
                    }
                );
            });

            // Add the current prompt
            contents.push({
                role: "user",
                parts: [{ text: prompt }]
            });

            const generationConfig: GenerationConfig = {
                temperature: 0.7,
                topP: 1,
                topK: 40,
                maxOutputTokens: 512,
            };

            const modelConfig = { model: gemini.model || 'gemini-1.5-flash' };

            // Define function declarations for tools
            const functionDeclarations: FunctionDeclaration[] = [
                {
                    name: "registrasiPelanggan",
                    description: "Pendaftaran pelanggan baru untuk berlangganan layanan WiFi atau internet. Harap masukkan data pelanggan dengan lengkap.",
                    parameters: {
                        type: SchemaType.OBJECT,
                        properties: {
                            nama: {
                                type: SchemaType.STRING,
                                description: "Nama lengkap pelanggan, contoh: 'Budi Santoso'",
                            },
                            phone: {
                                type: SchemaType.STRING,
                                description: "Nomor telepon aktif pelanggan, contoh: '081234567890'",
                            },
                            alamat: {
                                type: SchemaType.STRING,
                                description: "Alamat lengkap pemasangan layanan internet, contoh: 'Jl. Cempaka Putih Utara No. 12'",
                            },
                            paket_internet: {
                                type: SchemaType.STRING,
                                description: "Jenis atau nama paket internet yang ingin dipilih, contoh: '10Mbps' atau '20Mbps'",
                            }
                        },
                        required: ["nama", "phone", "alamat", "paket_internet"]
                    }
                }
            ];

            const tools = [{ functionDeclarations }];

            const model = this.genAI.getGenerativeModel({
                ...modelConfig,
                generationConfig,
                tools,
            });

            const result = await model.generateContent({
                contents,
                generationConfig,
                tools
            });

            const response = result.response;

            // Check if the model wants to call a function
            const functionCalls = response.functionCalls();

            if (functionCalls && functionCalls.length > 0) {
                // Handle function calls
                const functionResponses = await Promise.all(
                    functionCalls.map(async (call) => {
                        return call;
                    })
                );

                // Add function call and responses to contents
                contents.push({
                    role: "model",
                    parts: [{ text: "" }] // Add empty text part for function calls
                });

                contents.push({
                    role: "user",
                    parts: [{
                        text: `Function call results: ${JSON.stringify(functionResponses)}`
                    }]
                });

                this.logger.debug(`Function calls handled: ${JSON.stringify(functionResponses)}`);

                // Generate final response with function results
                const finalResult = await model.generateContent({
                    contents,
                    generationConfig,
                    tools
                });

                const finalResponse = finalResult.response;
                const responseText = finalResponse.text();

                // Save the chat history
                await this.geminiChatRepository.save({
                    geminiId,
                    sessionChat,
                    prompt,
                    response: responseText
                });

                return { response: responseText };
            } else {
                // No function calls, proceed normally
                const responseText = response.text();

                // Save the chat history
                await this.geminiChatRepository.save({
                    geminiId,
                    sessionChat,
                    prompt,
                    response: responseText
                });

                return { response: responseText };
            }
        } catch (error) {
            throw new BadRequestException({
                message: error.message,
                error: error.message
            });
        }
    }

    async findOne(id: string, uid: string): Promise<GeminiEntity> {
        const data = await this.geminiaiRepository.findOne({
            where: { id: Number(id), uid }
        });

        if (!data) {
            throw new BadRequestException('Data not found');
        }

        return data;
    }
}
