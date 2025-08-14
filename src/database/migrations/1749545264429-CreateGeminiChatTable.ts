import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateGeminiChatTable1749545264429 implements MigrationInterface {
    name = 'CreateGeminiChatTable1749545264429'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`gemini_chat\` (\`id\` int NOT NULL AUTO_INCREMENT, \`geminiId\` int NOT NULL, \`sessionChat\` varchar(100) NOT NULL, \`prompt\` text NOT NULL, \`response\` text NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), INDEX \`IDX_33b95b25cca615381eeff04d5d\` (\`sessionChat\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`gemini_chat\` ADD CONSTRAINT \`FK_48d3695d03548adc4379577d5d0\` FOREIGN KEY (\`geminiId\`) REFERENCES \`gemini\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`gemini_chat\` DROP FOREIGN KEY \`FK_48d3695d03548adc4379577d5d0\``);
        await queryRunner.query(`DROP INDEX \`IDX_33b95b25cca615381eeff04d5d\` ON \`gemini_chat\``);
        await queryRunner.query(`DROP TABLE \`gemini_chat\``);
    }

}
