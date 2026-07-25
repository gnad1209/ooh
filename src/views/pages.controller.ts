import { Controller, Get, Param, Render, Query, NotFoundException } from '@nestjs/common';
import { SubmissionsService } from '../submissions/submissions.service';

@Controller()
export class PagesController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Get()
  @Render('index')
  async getHomePage() {
    const stats = await this.submissionsService.getStats();
    return {
      title: 'Khung Cảnh Đường Phố - Chiếu Lời Nhắn Của Bạn Lên Biển Quảng Cáo OOH',
      stats,
    };
  }

  @Get('preview/:id')
  @Render('share')
  async getSharePage(@Param('id') id: string) {
    const submission = await this.submissionsService.findOne(id);
    if (!submission) {
      throw new NotFoundException('Lời nhắn không tồn tại hoặc đã bị xóa');
    }
    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    return {
      title: 'Xem Lời Nhắn OOH Billboard 9:16',
      submission,
      shareUrl: `${appUrl}/preview/${id}`,
    };
  }

  @Get('admin')
  @Render('admin')
  async getAdminPage(@Query('key') key?: string) {
    const adminKey = process.env.ADMIN_KEY || 'admin123';
    const isAuthed = !!key && key === adminKey;
    const hasAttempted = key !== undefined;
    const errorMessage = hasAttempted && !isAuthed ? '⚠️ Key Quản Trị không chính xác!' : '';

    let submissions = [];
    let stats = { totalSubmissions: 0, todaySubmissions: 0, totalShares: 0 };

    if (isAuthed) {
      submissions = await this.submissionsService.findAll();
      stats = await this.submissionsService.getStats();
    }

    return {
      title: 'Bảng Quản Trị Admin - Tổng Hợp Lời Nhắn OOH',
      isAuthed,
      errorMessage,
      adminKey: isAuthed ? adminKey : '',
      submissions,
      stats,
    };
  }
}
