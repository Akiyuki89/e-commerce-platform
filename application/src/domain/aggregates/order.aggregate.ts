import { AggregateRoot } from '@common/helpers/functions/aggregate-root.helper';
import { OrderItem } from '@domain/entities/order/order-item.entity';
import { OrderStatusValue } from '@domain/enums/order-status.enum';
import { OrderProps } from '@domain/interfaces/order.interface';
import { Address } from '@domain/value-objects/order/address.vo';
import { Money } from '@domain/value-objects/order/money.vo';
import { OrderStatus } from '@domain/value-objects/order/order-status.vo';

export class Order extends AggregateRoot<OrderProps> {
  private constructor(props: OrderProps, id?: string) {
    super(props, id);
  }

  // Método Fábrica: A única forma de criar um Pedido
  public static create(userId: string, id?: string): Order {
    const props: OrderProps = {
      userId,
      items: [],
      status: OrderStatus.create(OrderStatusValue.PENDING_PAYMENT),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return new Order(props, id);
  }

  // --- MÉTODOS COM LÓGICA DE NEGÓCIO ---

  public addItem(item: OrderItem): void {
    if (this.props.status.value !== OrderStatusValue.PENDING_PAYMENT) {
      throw new Error('Cannot add items to an order that is not pending payment.');
    }

    this.props.items.push(item);
    this.props.updatedAt = new Date();
  }

  public markAsPaid(): void {
    if (this.props.status.value !== OrderStatusValue.PENDING_PAYMENT) {
      throw new Error('Only an order with pending payment can be marked as paid.');
    }

    this.props.status = OrderStatus.create(OrderStatusValue.PAID);
    this.props.updatedAt = new Date();
    // Aqui você dispararia um evento de domínio: this.addDomainEvent(new OrderPaidEvent(this.id));
  }

  public ship(): void {
    if (this.props.status.value !== OrderStatusValue.PAID) {
      throw new Error('Only a paid order can be shipped.');
    }

    this.props.status = OrderStatus.create(OrderStatusValue.SHIPPED);
    this.props.updatedAt = new Date();
    // Disparar evento: OrderShippedEvent
  }

  public cancel(): void {
    if (this.props.status.value === OrderStatusValue.SHIPPED || this.props.status.value === OrderStatusValue.DELIVERED) {
      throw new Error('Cannot cancel a shipped or delivered order.');
    }

    this.props.status = OrderStatus.create(OrderStatusValue.CANCELED);
    this.props.updatedAt = new Date();
  }

  public setShippingAddress(address: Address): void {
    if (this.props.status.value === OrderStatusValue.SHIPPED || this.props.status.value === OrderStatusValue.DELIVERED) {
      throw new Error('Cannot change the shipping address of a shipped or delivered order.');
    }

    this.props.shippingAddress = address;
    this.props.updatedAt = new Date();
  }

  // --- GETTERS ---

  get total(): Money {
    return this.props.items.reduce((acc, item) => acc.add(item.total), Money.create(0));
  }

  get userId(): string {
    return this.props.userId;
  }

  get items(): OrderItem[] {
    return this.props.items;
  }

  get status(): OrderStatusValue {
    return this.props.status.value;
  }

  get shippingAddress(): Address | undefined {
    return this.props.shippingAddress;
  }
}
