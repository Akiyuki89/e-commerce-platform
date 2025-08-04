interface IEnvConfig {
  getProdDomain(): string;
  getLocalDomain(): string;
  getMongoUri(): string;
  getRedisUrl(): string;
  getRedisAttemptsBlock(): number;
  getJwtSecret(): string
  getJwtRefreshSecret(): string;
  getJwtExpiresInSeconds(): number;
  getJwtRefreshExpiresInSeconds(): number;
  getRegion(): string;
  getBucketName(): string;
  getAccessKeyId(): string;
  getSecretAccessKey(): string;
  getStripeApiKey(): string;  
  getStripeApiVersion(): string;
  getRabbitMQUrl(): string;
  getRabbitMqInternalExchange(): string;
  getRabbitMqInternalQueue(): string;
  getRabbitMqExternalExchange(): string;
  getRabbitMqExternalQueue(): string;
}

export { IEnvConfig };
