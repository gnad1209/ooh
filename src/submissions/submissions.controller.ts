import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Req,
  Res,
  Header,
  UsePipes,
  ValidationPipe,
  Query,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';

@Controller('api')
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Post('submissions')
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  async create(@Body() createSubmissionDto: CreateSubmissionDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;
    const result = await this.submissionsService.create(createSubmissionDto, ip);
    return {
      success: true,
      message: 'Gửi lời nhắn thành công!',
      data: {
        id: result._id,
        email: result.email,
        message: result.message,
        oohImageBase64: result.oohImageBase64,
        createdAt: result.createdAt,
      },
    };
  }

  @Post('submissions/:id/share')
  async recordShare(@Param('id') id: string) {
    return await this.submissionsService.incrementShareCount(id);
  }

  @Get('admin/submissions')
  async getAllSubmissions(@Query('key') key: string) {
    // Simple admin key check fallback
    const expectedKey = process.env.ADMIN_KEY || 'admin123';
    if (key !== expectedKey) {
      return { success: false, message: 'Unauthorized key' };
    }
    const submissions = await this.submissionsService.findAll();
    const stats = await this.submissionsService.getStats();
    return {
      success: true,
      stats,
      data: submissions,
    };
  }

  @Get('admin/export')
  async exportCsv(@Query('key') key: string, @Res() res: Response) {
    const expectedKey = process.env.ADMIN_KEY || 'admin123';
    if (key !== expectedKey) {
      return res.status(401).send('Unauthorized');
    }

    const submissions = await this.submissionsService.findAll();
    let csv = 'ID,Email,Lời Nhắn,Số Lượt Chia Sẻ,Ngày Tạo,IP Address\n';

    submissions.forEach((item) => {
      const cleanMessage = `"${(item.message || '').replace(/"/g, '""')}"`;
      const cleanEmail = `"${(item.email || '').replace(/"/g, '""')}"`;
      const dateStr = new Date(item.createdAt).toLocaleString('vi-VN');
      csv += `${item._id},${cleanEmail},${cleanMessage},${item.shareCount || 0},"${dateStr}",${item.ipAddress || ''}\n`;
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="danh_sach_loi_nhan_ooh.csv"');
    // Add BOM for UTF-8 Excel support in Vietnamese
    return res.send('\uFEFF' + csv);
  }
}
