import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { GeminiEntity } from './gemini.entity';

@Entity('gemini_chat')
export class GeminiChatEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    geminiId: number;

    @Column({ length: 100 })
    @Index()
    sessionChat: string;

    @Column('text')
    prompt: string;

    @Column('text')
    response: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @ManyToOne(() => GeminiEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'geminiId' })
    gemini: GeminiEntity;
}
