import { OrderItem } from '@domain/entities/order/order-item.entity';
import { Address } from '@domain/value-objects/order/address.vo';
import { Money } from '@domain/value-objects/order/money.vo';
import { OrderStatus } from '@domain/value-objects/order/order-status.vo';

interface OrderProps {
  userId: string;
  items: OrderItem[];
  status: OrderStatus;
  shippingAddress?: Address;
  createdAt: Date;
  updatedAt: Date;
}

interface OrderItemProps {
  productId: string;
  quantity: number;
  price: Money;
}

interface AddressProps {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
}

export { OrderProps, OrderItemProps, AddressProps };
