import { MigrationInterface, QueryRunner } from "typeorm";

export class AddKolomToWhatsappTable1750149206601 implements MigrationInterface {
    name = 'AddKolomToWhatsappTable1750149206601'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`whatsapp\` ADD \`isDevelopment\` tinyint(1) NOT NULL DEFAULT '1'`);
        await queryRunner.query(`ALTER TABLE \`whatsapp\` ADD \`debugPhone\` varchar(20) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`whatsapp\` DROP COLUMN \`debugPhone\``);
        await queryRunner.query(`ALTER TABLE \`whatsapp\` DROP COLUMN \`isDevelopment\``);
    }

}
