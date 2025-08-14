import { MigrationInterface, QueryRunner } from "typeorm";

export class AddGeminiToWhatsappTable1750167372911 implements MigrationInterface {
    name = 'AddGeminiToWhatsappTable1750167372911'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`whatsapp\` ADD \`geminiId\` int NULL`);
        await queryRunner.query(`ALTER TABLE \`whatsapp\` ADD UNIQUE INDEX \`IDX_4fa3fadb515b9d301dd191804c\` (\`geminiId\`)`);
        await queryRunner.query(`CREATE UNIQUE INDEX \`REL_4fa3fadb515b9d301dd191804c\` ON \`whatsapp\` (\`geminiId\`)`);
        await queryRunner.query(`ALTER TABLE \`whatsapp\` ADD CONSTRAINT \`FK_4fa3fadb515b9d301dd191804c4\` FOREIGN KEY (\`geminiId\`) REFERENCES \`gemini\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`whatsapp\` DROP FOREIGN KEY \`FK_4fa3fadb515b9d301dd191804c4\``);
        await queryRunner.query(`DROP INDEX \`REL_4fa3fadb515b9d301dd191804c\` ON \`whatsapp\``);
        await queryRunner.query(`ALTER TABLE \`whatsapp\` DROP INDEX \`IDX_4fa3fadb515b9d301dd191804c\``);
        await queryRunner.query(`ALTER TABLE \`whatsapp\` DROP COLUMN \`geminiId\``);
    }

}
