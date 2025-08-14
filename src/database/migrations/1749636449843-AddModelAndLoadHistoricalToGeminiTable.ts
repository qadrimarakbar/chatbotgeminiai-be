import { MigrationInterface, QueryRunner } from "typeorm";

export class AddModelAndLoadHistoricalToGeminiTable1749636449843 implements MigrationInterface {
    name = 'AddModelAndLoadHistoricalToGeminiTable1749636449843'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`gemini\` ADD \`loadHistorical\` int NOT NULL DEFAULT '5'`);
        await queryRunner.query(`ALTER TABLE \`gemini\` ADD \`model\` varchar(255) NOT NULL DEFAULT 'gemini-1.5-flash'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`gemini\` DROP COLUMN \`model\``);
        await queryRunner.query(`ALTER TABLE \`gemini\` DROP COLUMN \`loadHistorical\``);
    }

}
