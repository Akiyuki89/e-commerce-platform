import { Entity } from '@common/helpers/functions/generator-id.helper';
import { OrderItemProps } from '@domain/interfaces/order.interface';
import { Money } from '@domain/value-objects/order/money.vo';

export class OrderItem extends Entity<OrderItemProps> {
  private constructor(props: OrderItemProps, id?: string) {
    super(props, id);
  }

  public static create(props: OrderItemProps, id?: string): OrderItem {
    if (props.quantity <= 0) {
      throw new Error('Quantity must be greater than zero.');
    }

    return new OrderItem(props, id);
  }

  get productId(): string {
    return this.props.productId;
  }

  get quantity(): number {
    return this.props.quantity;
  }

  get price(): Money {
    return this.props.price;
  }

  get total(): Money {
    return Money.create(this.props.price.amount * this.props.quantity, this.props.price.currency);
  }
}
