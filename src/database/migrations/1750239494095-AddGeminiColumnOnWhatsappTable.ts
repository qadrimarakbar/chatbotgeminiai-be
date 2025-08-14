import { MigrationInterface, QueryRunner } from "typeorm";

export class AddGeminiColumnOnWhatsappTable1750239494095 implements MigrationInterface {
    name = 'AddGeminiColumnOnWhatsappTable1750239494095'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`whatsapp\` ADD \`geminiId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`whatsapp\` ADD CONSTRAINT \`FK_4fa3fadb515b9d301dd191804c4\` FOREIGN KEY (\`geminiId\`) REFERENCES \`gemini\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`whatsapp\` DROP FOREIGN KEY \`FK_4fa3fadb515b9d301dd191804c4\``);
        await queryRunner.query(`ALTER TABLE \`whatsapp\` DROP COLUMN \`geminiId\``);
    }

}
