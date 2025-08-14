import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('gemini')
export class GeminiEntity {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    @Index()
    uid: string;

    @Column()
    name: string;

    @Column('text')
    instruction: string;

    @Column({ default: 5 })
    loadHistorical: number;

    @Column({ default: 'gemini-1.5-flash' })
    model: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    apiKey: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
