import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SubmissionsModule } from './submissions/submissions.module';
import { ViewsModule } from './views/views.module';
import { MailModule } from './mail/mail.module';
import * as dotenv from 'dotenv';

dotenv.config();

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGODB_URI || '', {
      serverSelectionTimeoutMS: 5000,
    }),
    SubmissionsModule,
    ViewsModule,
    MailModule,
  ],
})
export class AppModule { }
