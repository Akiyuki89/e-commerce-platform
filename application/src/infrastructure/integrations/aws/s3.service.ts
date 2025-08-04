import 'multer';
import { Injectable, Logger } from '@nestjs/common';
import { S3Client, HeadBucketCommand, CreateBucketCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { EnvConfigService } from '@common/env/services/env-config.service';

@Injectable()
export class S3Service {
  private readonly s3: S3Client;
  private readonly bucketName: string;
  private readonly logger = new Logger(S3Service.name);

  constructor(private readonly envService: EnvConfigService) {
    this.bucketName = this.envService.getBucketName();
    this.s3 = new S3Client({
      region: this.envService.getRegion(),
      credentials: {
        accessKeyId: this.envService.getAccessKeyId(),
        secretAccessKey: this.envService.getSecretAccessKey(),
      },
    });

    this.createBucket();
  }

  private async createBucket() {
    try {
      const headCommand = new HeadBucketCommand({ Bucket: this.bucketName });

      await this.s3.send(headCommand);
      this.logger.log(`Bucket '${this.bucketName}' already exists.`);
    } catch (err: any) {
      if (err.name === 'NotFound') {
        const createCommand = new CreateBucketCommand({ Bucket: this.bucketName });

        await this.s3.send(createCommand);
        this.logger.log(`Bucket '${this.bucketName}' created successfully.`);
      } else {
        this.logger.error(`Error verifying bucket: ${err.message}`, err.stack);
        throw err;
      }
    }
  }

  async uploadImage(image: Express.Multer.File, prefix = ''): Promise<string> {
    const fileName = `${Date.now()}-${image.originalname}`;
    const key = `${prefix}${fileName}`;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: image.buffer,
        ContentType: image.mimetype,
        ContentDisposition: `inline; filename="${fileName}"`,
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    );

    const url = `https://${this.bucketName}.s3.${this.envService.getRegion()}.amazonaws.com/${key}`;
    this.logger.log(`File '${image.originalname}' uploaded successfully! URL: ${url}`);
    return url;
  }
}
