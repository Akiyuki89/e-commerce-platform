import { OrderStatusValue } from '@domain/enums/order-status.enum';

export class OrderStatus {
  public readonly value: OrderStatusValue;

  private constructor(value: OrderStatusValue) {
    this.value = value;
  }

  public static create(value: OrderStatusValue = OrderStatusValue.PENDING_PAYMENT): OrderStatus {
    return new OrderStatus(value);
  }
}
