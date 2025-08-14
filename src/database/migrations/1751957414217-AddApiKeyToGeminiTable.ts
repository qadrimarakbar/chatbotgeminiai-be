import { MigrationInterface, QueryRunner } from "typeorm";

export class AddApiKeyToGeminiTable1751957414217 implements MigrationInterface {
    name = 'AddApiKeyToGeminiTable1751957414217'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`gemini\` ADD \`apiKey\` varchar(255) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`gemini\` DROP COLUMN \`apiKey\``);
    }

}
