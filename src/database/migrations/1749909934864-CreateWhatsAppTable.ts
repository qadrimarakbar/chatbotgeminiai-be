import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateWhatsAppTable1749909934864 implements MigrationInterface {
    name = 'CreateWhatsAppTable1749909934864'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`whatsapp\` (\`id\` int NOT NULL AUTO_INCREMENT, \`uid\` varchar(255) NOT NULL, \`name\` varchar(255) NOT NULL, \`session\` varchar(255) NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), INDEX \`IDX_38e017dec4b5d696eec3ee54a6\` (\`uid\`), UNIQUE INDEX \`IDX_e519a71714f5a63d25464cd727\` (\`session\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE INDEX \`IDX_f665a12581316a78da6a7df020\` ON \`gemini\` (\`uid\`)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_f665a12581316a78da6a7df020\` ON \`gemini\``);
        await queryRunner.query(`DROP INDEX \`IDX_e519a71714f5a63d25464cd727\` ON \`whatsapp\``);
        await queryRunner.query(`DROP INDEX \`IDX_38e017dec4b5d696eec3ee54a6\` ON \`whatsapp\``);
        await queryRunner.query(`DROP TABLE \`whatsapp\``);
    }

}
