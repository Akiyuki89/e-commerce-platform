import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { connect, AmqpConnectionManager, ChannelWrapper } from 'amqp-connection-manager';
import { RabbitMQConfig } from '@infrastructure/messaging/rabbitmq/config/rabbitmq.config';
import { IRabbitMQConfig } from '@shared/interfaces/rabbitmq-config.interface';

@Injectable()
export class RabbitMQPublisher implements OnModuleInit {
  private readonly logger = new Logger(RabbitMQPublisher.name);
  private readonly rabbitConfig: IRabbitMQConfig;
  private connection!: AmqpConnectionManager;
  private channel!: ChannelWrapper;

  constructor(private readonly config: RabbitMQConfig) {
    this.rabbitConfig = this.config.getConfig();
  }

  async onModuleInit(): Promise<void> {
    await this.init();
  }

  async init(): Promise<void> {
    this.logger.log('Connecting to RabbitMQ from amqp-connection-manager...');

    try {
      this.connection = connect([this.rabbitConfig.url]);

      this.connection.on('connect', () => {
        this.logger.log('RabbitMQ Publisher connected.');
      });

      this.connection.on('disconnect', params => {
        this.logger.warn('RabbitMQ Publisher disconnected!', params.err);
      });

      this.channel = this.connection.createChannel({
        json: false,
        setup: async (channel: { assertExchange: (arg0: string, arg1: string, arg2: { durable: boolean }) => any }) => {
          await channel.assertExchange(this.rabbitConfig.internalExchange, 'topic', { durable: true });
          await channel.assertExchange(this.rabbitConfig.externalExchange, 'topic', { durable: true });
          this.logger.log('Exchanges asserted successfully.');
        },
      });
    } catch (error) {
      this.logger.error('Error initializing RabbitMQ Publisher:', error);
    }
  }

  async publish(eventName: string, payload: any): Promise<void> {
    if (!this.channel) {
      this.logger.error(`Cannot publish event ${eventName}: Channel not initialized.`);
      return;
    }

    try {
      const message = Buffer.from(JSON.stringify(payload));
      await this.channel.publish(this.rabbitConfig.internalExchange, eventName, message, {
        persistent: true,
      });
      this.logger.log(`Event published: ${eventName}`);
    } catch (error) {
      this.logger.error(`Failed to publish event ${eventName}:`, error);
    }
  }

  async publishToExternal(eventName: string, payload: any): Promise<void> {
    if (!this.channel) {
      this.logger.error(`Cannot publish external event ${eventName}: Channel not initialized.`);
      return;
    }

    try {
      const message = Buffer.from(JSON.stringify(payload));
      await this.channel.publish(this.rabbitConfig.externalExchange, `external.${eventName}`, message, {
        persistent: true,
      });
      this.logger.log(`External event published: ${eventName}`);
    } catch (error) {
      this.logger.error(`Failed to publish external event ${eventName}:`, error);
    }
  }
}
