import { GeminiEntity } from '../../geminiai/entities/gemini.entity';
import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
    ManyToOne,
    JoinColumn,
} from 'typeorm';

@Entity('whatsapp')
export class WhatsappEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => GeminiEntity, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'geminiId' })
    gemini: GeminiEntity | null;

    @Column()
    @Index()
    uid: string;

    @Column()
    name: string;

    @Column({ unique: true })
    session: string;

    @Column({ type: 'tinyint', width: 1, default: 1 })
    isDevelopment: boolean;

    @Column({ type: 'varchar', length: 20, nullable: true })
    debugPhone: string | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
