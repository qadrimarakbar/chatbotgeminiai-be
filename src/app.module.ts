import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GeminiaiModule } from './api/geminiai/geminiai.module';
import { WhatsappModule } from './api/whatsapp/whatsapp.module';
import { FirebaseAuthMiddleware } from './auth/firebase-auth.middleware';
import { WebhookAuthMiddleware } from './auth/webhook-auth.middleware';
import { WebhookModule } from './api/webhook/webhook.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false,
        migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
        migrationsRun: true
      }),
      inject: [ConfigService],
    }),
    GeminiaiModule,
    WhatsappModule,
    WebhookModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {

    consumer
      .apply(FirebaseAuthMiddleware)
      .exclude({ path: 'webhook/*path', method: RequestMethod.ALL }) // 🛡️ exclude webhook
      .forRoutes('*');

    consumer
      .apply(WebhookAuthMiddleware)
      .forRoutes({ path: 'webhook/*path', method: RequestMethod.ALL }); // 🎯 khusus webhook

  }
}
