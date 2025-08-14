import { DataSource } from 'typeorm';
import { join } from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'geminiai',
    entities: [join(__dirname, 'src', '**', '*.entity.{ts,js}')],
    migrations: [join(__dirname, 'src', 'database', 'migrations', '*{.ts,.js}')],
});

export default dataSource;
module.exports = dataSource;
