import { Module } from '@nestjs/common';
import { PagesController } from './pages.controller';
import { SubmissionsModule } from '../submissions/submissions.module';

@Module({
  imports: [SubmissionsModule],
  controllers: [PagesController],
})
export class ViewsModule {}
