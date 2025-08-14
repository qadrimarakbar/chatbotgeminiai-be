import { Controller, Get, Req } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Get()
  getHello(@Req() req: Request): { message: string, uid: string, email: string } {
    const user = (req as any).user;
    return {
      message: 'Data berhasil diambil',
      uid: user.uid,
      email: user.email,
    };
    // return this.appService.getHello();
  }
}
