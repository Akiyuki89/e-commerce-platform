import { Order } from '@domain/aggregates/order.aggregate';

export interface IOrderRepository {
  findById(id: string): Promise<Order | null>;
  findByUser(userId: string): Promise<Order[]>;
  save(order: Order): Promise<void>;
}
