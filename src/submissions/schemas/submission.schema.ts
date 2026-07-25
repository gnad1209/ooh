import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SubmissionDocument = Submission & Document;

@Schema({ timestamps: true })
export class Submission {
  @Prop({ required: true, trim: true, lowercase: true })
  email: string;

  @Prop({ required: true, trim: true, maxlength: 250 })
  message: string;

  @Prop({ required: false, default: 'cyberpunk' })
  theme?: string;

  @Prop({ required: false, default: '#FFFFFF' })
  textColor?: string;

  @Prop({ required: false, default: 'Montserrat' })
  textFont?: string;

  @Prop({ required: false })
  customBgBase64?: string;

  @Prop({ default: 0 })
  shareCount: number;

  @Prop({ required: false })
  ipAddress?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const SubmissionSchema = SchemaFactory.createForClass(Submission);
SubmissionSchema.index({ createdAt: -1 });
