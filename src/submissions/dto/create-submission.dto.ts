import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateSubmissionDto {
  @IsEmail({}, { message: 'Email không đúng định dạng' })
  @IsNotEmpty({ message: 'Vui lòng nhập Email' })
  email: string;

  @IsString({ message: 'Lời nhắn phải là chuỗi' })
  @IsNotEmpty({ message: 'Vui lòng nhập lời nhắn' })
  @MaxLength(200, { message: 'Lời nhắn không được vượt quá 200 ký tự' })
  message: string;

  @IsOptional()
  @IsString()
  theme?: string;

  @IsOptional()
  @IsString()
  textColor?: string;

  @IsOptional()
  @IsString()
  textFont?: string;

  @IsOptional()
  @IsString()
  customBgBase64?: string;
}
