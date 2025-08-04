import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Channel } from 'amqplib';
import { connect, AmqpConnectionManager, ChannelWrapper } from 'amqp-connection-manager';
import { RabbitMQConfig } from '@infrastructure/messaging/rabbitmq/config/rabbitmq.config';
import { IRabbitMQConfig } from '@shared/interfaces/rabbitmq-config.interface';

@Injectable()
export class RabbitMQSubscriber implements OnModuleInit {
  private readonly logger = new Logger(RabbitMQSubscriber.name);
  private readonly rabbitConfig: IRabbitMQConfig;
  private connection!: AmqpConnectionManager;
  private channel!: ChannelWrapper;
  private isReady = false;

  private readonly internalHandlers = new Map<string, (payload: any) => Promise<void>>();
  private readonly externalHandlers = new Map<string, (payload: any) => Promise<void>>();
  private pendingSubscriptions: Array<() => Promise<void>> = [];

  constructor(private readonly config: RabbitMQConfig) {
    this.rabbitConfig = this.config.getConfig();
  }

  async onModuleInit(): Promise<void> {
    await this.init();
  }

  async init(): Promise<void> {
    try {
      this.logger.log('Connecting to RabbitMQ from amqp-connection-manager...');

      this.connection = connect([this.rabbitConfig.url]);

      this.connection.on('connect', () => {
        this.logger.log('RabbitMQ Subscriber connected.');
      });

      this.connection.on('disconnect', params => {
        this.logger.warn('RabbitMQ Subscriber disconnected!', params.err);
      });

      this.channel = this.connection.createChannel({
        json: false,
        setup: async (channel: Channel) => {
          await channel.assertExchange(this.rabbitConfig.internalExchange, 'topic', { durable: true });
          await channel.assertExchange(this.rabbitConfig.externalExchange, 'topic', { durable: true });

          for (const [eventName, handler] of this.internalHandlers.entries()) {
            const queueName = `${eventName}-queue`;
            await this.setupConsumer(channel, eventName, queueName, handler, false);
          }

          for (const [eventName, handler] of this.externalHandlers.entries()) {
            const queueName = `external-${eventName}-queue`;
            await this.setupConsumer(channel, `external.${eventName}`, queueName, handler, true);
          }

          this.isReady = true;

          for (const subscribe of this.pendingSubscriptions) {
            await subscribe();
          }
          this.pendingSubscriptions = [];

          this.logger.log('Exchanges and subscriptions setup completed.');
        },
      });
    } catch (error) {
      this.logger.error('Error initializing RabbitMQ Subscriber:', error);
    }
  }

  private async setupConsumer(channel: Channel, routingKey: string, queueName: string, handler: (payload: any) => Promise<void>, isExternal: boolean): Promise<void> {
    if (!channel) {
      throw new Error(`RabbitMQ channel is undefined when trying to assert queue "${queueName}"`);
    }

    await channel.assertQueue(queueName, { durable: true });

    const exchange = isExternal ? this.rabbitConfig.externalExchange : this.rabbitConfig.internalExchange;
    await channel.bindQueue(queueName, exchange, routingKey);

    await channel.consume(queueName, async (msg: any) => {
      if (msg) {
        try {
          const event = JSON.parse(msg.content.toString());
          this.logger.log(`${isExternal ? 'External' : 'Internal'} event received: ${routingKey}`);
          await handler(event);
          channel.ack(msg);
        } catch (error) {
          this.logger.error(`Error processing ${isExternal ? 'external' : 'internal'} event ${routingKey}:`, error);
        }
      }
    });

    this.logger.log(`Subscribed to ${isExternal ? 'external' : 'internal'} event: ${routingKey} on queue: ${queueName}`);
  }

  async subscribe(eventName: string, handler: (payload: any) => Promise<void>, queueName: string): Promise<void> {
    if (this.internalHandlers.has(eventName)) {
      this.logger.warn(`Already subscribed to internal event: ${eventName}`);
      return;
    }

    this.internalHandlers.set(eventName, handler);

    if (!this.channel || !this.isReady) {
      this.logger.warn(`Channel not ready, deferring subscription to: ${eventName}`);
      this.pendingSubscriptions.push(() => this.setupConsumer(this.channel as any, eventName, queueName, handler, false));
      return;
    }

    try {
      await this.setupConsumer(this.channel as any, eventName, queueName, handler, false);
    } catch (error) {
      this.logger.error(`Error subscribing to internal event ${eventName}:`, error);
    }
  }

  async subscribeToExternal(eventName: string, handler: (payload: any) => Promise<void>, queueName: string): Promise<void> {
    if (this.externalHandlers.has(eventName)) {
      this.logger.warn(`Already subscribed to external event: ${eventName}`);
      return;
    }

    this.externalHandlers.set(eventName, handler);

    if (!this.channel || !this.isReady) {
      this.logger.warn(`Channel not ready, deferring external subscription to: ${eventName}`);
      this.pendingSubscriptions.push(() => this.setupConsumer(this.channel as any, `external.${eventName}`, queueName, handler, true));
      return;
    }

    try {
      await this.setupConsumer(this.channel as any, `external.${eventName}`, queueName, handler, true);
    } catch (error) {
      this.logger.error(`Error subscribing to external event ${eventName}:`, error);
    }
  }
}
