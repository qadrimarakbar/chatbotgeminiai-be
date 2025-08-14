import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return the expected message object', () => {
      const mockReq = { user: { uid: 'test-uid', email: 'test@email.com' } } as any;
      expect(appController.getHello(mockReq)).toEqual({
        message: 'Data berhasil diambil',
        uid: 'test-uid',
        email: 'test@email.com',
      });
    });
  });
});
