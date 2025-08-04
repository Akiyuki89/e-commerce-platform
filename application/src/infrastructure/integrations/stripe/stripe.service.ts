import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { EnvConfigService } from '@common/env/services/env-config.service';

@Injectable()
export class StripeService {
  public readonly stripe: Stripe;

  constructor(private readonly envService: EnvConfigService) {
    const apiKey = this.envService.getStripeApiKey();
    const apiVersion = this.envService.getStripeApiVersion();

    if (!apiKey) {
      throw new Error('Stripe API key is not configured.');
    }

    // Instanciamos o cliente Stripe no construtor
    this.stripe = new Stripe(apiKey, {
      apiVersion: apiVersion as Stripe.LatestApiVersion,
      // Você pode adicionar outras opções aqui, como timeout
      // timeout: 20000,
    });
  }

  // Método de exemplo para usar o cliente
  async createPaymentIntent(amount: number, currency: string) {
    return this.stripe.paymentIntents.create({
      amount: amount * 100,
      currency: currency,
    });
  }

  async getCustomerById(id: string) {
    return this.stripe.customers.retrieve(id);
  }
}
