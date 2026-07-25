import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Submission, SubmissionDocument } from './schemas/submission.schema';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { MailService } from '../mail/mail.service';

export interface ISubmission {
  _id: string;
  email: string;
  message: string;
  theme?: string;
  textColor?: string;
  textFont?: string;
  customBgBase64?: string;
  shareCount: number;
  ipAddress?: string;
  createdAt: Date;
  updatedAt?: Date;
}

@Injectable()
export class SubmissionsService {
  private readonly logger = new Logger(SubmissionsService.name);
  private memoryStore: ISubmission[] = [];

  constructor(
    @InjectModel(Submission.name)
    private submissionModel: Model<SubmissionDocument>,
    private readonly mailService: MailService,
  ) {}

  async create(createSubmissionDto: CreateSubmissionDto, ipAddress?: string): Promise<ISubmission> {
    let result: ISubmission | null = null;
    try {
      if (this.isMongoConnected()) {
        const createdSubmission = new this.submissionModel({
          ...createSubmissionDto,
          ipAddress,
        });
        const saved = await createdSubmission.save();
        result = {
          _id: saved._id.toString(),
          email: saved.email,
          message: saved.message,
          theme: saved.theme,
          textColor: saved.textColor,
          textFont: saved.textFont,
          customBgBase64: saved.customBgBase64,
          shareCount: saved.shareCount || 0,
          ipAddress: saved.ipAddress,
          createdAt: saved.createdAt || new Date(),
          updatedAt: saved.updatedAt,
        };
      }
    } catch (err) {
      this.logger.warn(`MongoDB save failed, using memory store fallback: ${err.message}`);
    }

    if (!result) {
      // Fallback in-memory save
      const newRecord: ISubmission = {
        _id: 'sub_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        email: createSubmissionDto.email,
        message: createSubmissionDto.message,
        theme: createSubmissionDto.theme || 'cyberpunk',
        textColor: createSubmissionDto.textColor || '#FFFFFF',
        textFont: createSubmissionDto.textFont || 'Montserrat',
        customBgBase64: createSubmissionDto.customBgBase64,
        shareCount: 0,
        ipAddress,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.memoryStore.unshift(newRecord);
      result = newRecord;
    }

    // Send confirmation email asynchronously without blocking response
    if (result.email) {
      this.mailService
        .sendSubmissionConfirmation(result.email, result._id, result.message)
        .catch((err) => this.logger.error(`Error sending email: ${err.message}`));
    }

    return result;
  }

  async findAll(): Promise<ISubmission[]> {
    try {
      if (this.isMongoConnected()) {
        const mongoResults = await this.submissionModel
          .find()
          .select('-customBgBase64')
          .sort({ createdAt: -1 })
          .lean()
          .exec();

        if (mongoResults && mongoResults.length > 0) {
          return mongoResults.map((item: any) => ({
            _id: item._id.toString(),
            email: item.email,
            message: item.message,
            theme: item.theme || 'cyberpunk',
            textColor: item.textColor || '#FFFFFF',
            textFont: item.textFont || 'Montserrat',
            shareCount: item.shareCount || 0,
            ipAddress: item.ipAddress,
            createdAt: item.createdAt || new Date(),
            updatedAt: item.updatedAt,
          }));
        }
      }
    } catch (err) {
      this.logger.warn(`MongoDB findAll failed: ${err.message}`);
    }
    return this.memoryStore;
  }

  async findOne(id: string): Promise<ISubmission | undefined> {
    try {
      if (this.isMongoConnected()) {
        const doc = await this.submissionModel.findById(id).exec();
        if (doc) {
          return {
            _id: doc._id.toString(),
            email: doc.email,
            message: doc.message,
            theme: doc.theme || 'cyberpunk',
            textColor: doc.textColor || '#FFFFFF',
            textFont: doc.textFont || 'Montserrat',
            customBgBase64: doc.customBgBase64,
            shareCount: doc.shareCount || 0,
            ipAddress: doc.ipAddress,
            createdAt: doc.createdAt || new Date(),
            updatedAt: doc.updatedAt,
          };
        }
      }
    } catch (err) {
      // fallback search
    }
    return this.memoryStore.find((item) => item._id === id);
  }

  async incrementShareCount(id: string) {
    try {
      if (this.isMongoConnected()) {
        await this.submissionModel.findByIdAndUpdate(id, { $inc: { shareCount: 1 } }).exec();
      }
    } catch (err) {
      // ignore
    }
    const memItem = this.memoryStore.find((item) => item._id === id);
    if (memItem) {
      memItem.shareCount = (memItem.shareCount || 0) + 1;
    }
    return { success: true };
  }

  async getStats() {
    const list = await this.findAll();
    const total = list.length;
    const todayCount = list.filter((item) => {
      const itemDate = new Date(item.createdAt);
      const today = new Date();
      return (
        itemDate.getDate() === today.getDate() &&
        itemDate.getMonth() === today.getMonth() &&
        itemDate.getFullYear() === today.getFullYear()
      );
    }).length;

    const totalShares = list.reduce((sum, item) => sum + (item.shareCount || 0), 0);

    return {
      totalSubmissions: total,
      todaySubmissions: todayCount,
      totalShares,
    };
  }

  private isMongoConnected(): boolean {
    return this.submissionModel && this.submissionModel.db && this.submissionModel.db.readyState === 1;
  }
}
