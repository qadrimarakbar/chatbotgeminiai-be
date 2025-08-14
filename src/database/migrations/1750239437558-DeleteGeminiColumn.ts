import { MigrationInterface, QueryRunner } from "typeorm";

export class DeleteGeminiColumn1750239437558 implements MigrationInterface {
    name = 'DeleteGeminiColumn1750239437558'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`whatsapp\` DROP FOREIGN KEY \`FK_4fa3fadb515b9d301dd191804c4\``);
        await queryRunner.query(`DROP INDEX \`REL_4fa3fadb515b9d301dd191804c\` ON \`whatsapp\``);
        await queryRunner.query(`ALTER TABLE \`whatsapp\` DROP COLUMN \`geminiId\``);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`whatsapp\` ADD \`geminiId\` int NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX \`REL_4fa3fadb515b9d301dd191804c\` ON \`whatsapp\` (\`geminiId\`)`);
        await queryRunner.query(`ALTER TABLE \`whatsapp\` ADD CONSTRAINT \`FK_4fa3fadb515b9d301dd191804c4\` FOREIGN KEY (\`geminiId\`) REFERENCES \`gemini\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

}
