import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IEnvConfig } from '@shared/interfaces/env-config.interface';

@Injectable()
export class EnvConfigService implements IEnvConfig {
  constructor(private configService: ConfigService) {}

  // MongoDB
  getMongoUri(): string {
    return this.configService.get<string>('MONGO_URI') ?? 'mongodb://localhost:27017/Jackpot';
  }

  // CORS
  getProdDomain(): string {
    return this.configService.get<string>('PROD_DOMAIN') ?? 'localhost:3000';
  }

  getLocalDomain(): string {
    return this.configService.get<string>('LOCAL_DOMAIN') ?? 'localhost:3000';
  }

  // Redis
  getRedisUrl(): string {
    return this.configService.get<string>('REDIS_URL') ?? 'redis://localhost:6379';
  }

  getRedisMaxLogin(): number {
    return this.configService.get<number>('MAX_LOGIN_ATTEMPTS') ?? 5;
  }

  getRedisAttemptsBlock(): number {
    return this.configService.get<number>('BLOCK_TIME') ?? 0;
  }

  // JWT
  getJwtSecret(): string {
    return this.configService.get<string>('JWT_SECRET') ?? 'secret';
  }

  getJwtRefreshSecret(): string {
    return this.configService.get<string>('JWT_SECRET_REFRESH') ?? 'secret';
  }

  getJwtExpiresInSeconds(): number {
    return this.configService.get<number>('JWT_EXPIRES_IN_SECONDS') ?? 3600;
  }

  getJwtRefreshExpiresInSeconds(): number {
    return this.configService.get<number>('JWT_EXPIRES_REFRESH_IN_SECONDS') ?? 3600;
  }

  // AWS S3
  getRegion(): string {
    return this.configService.get<string>('AWS_REGION') ?? 'us-east-1';
  }

  getBucketName(): string {
    return this.configService.get<string>('AWS_S3_BUCKET_NAME') ?? 'default-bucket';
  }

  getAccessKeyId(): string {
    return this.configService.get<string>('AWS_ACCESS_KEY_ID') ?? 'default-access-key-id';
  }

  getSecretAccessKey(): string {
    return this.configService.get<string>('AWS_SECRET_ACCESS_KEY') ?? 'default-secret-access-key';
  }

  // Stripe
  getStripeApiKey(): string {
    return this.configService.get<string>('STRIPE_API_KEY') ?? 'default-stripe-api-key';
  }

  getStripeApiVersion(): string {
    return this.configService.get<string>('STRIPE_API_VERSION') ?? '2020-08-27';
  }

  // Queue
  getRabbitMQUrl(): string {
    return this.configService.get<string>('RABBITMQ_URL') ?? 'amqp://localhost';
  }

  getRabbitMqInternalExchange(): string {
    return this.configService.get<string>('RABBITMQ_INTERNAL_EXCHANGE') ?? 'internal_exchange';
  }

  getRabbitMqInternalQueue(): string {
    return this.configService.get<string>('RABBITMQ_INTERNAL_QUEUE') ?? 'default_queue';
  }

  getRabbitMqExternalExchange(): string {
    return this.configService.get<string>('RABBITMQ_EXTERNAL_EXCHANGE') ?? 'external_exchange';
  }

  getRabbitMqExternalQueue(): string {
    return this.configService.get<string>('RABBITMQ_EXTERNAL_QUEUE') ?? 'default_queue';
  }
}
