export class Money {
  public readonly amount: number;
  public readonly currency: string;

  private constructor(amount: number, currency: string) {
    if (amount < 0) {
      throw new Error('Amount cannot be negative.');
    }

    if (!currency) {
      throw new Error('Currency must be provided.');
    }

    this.amount = amount;
    this.currency = currency;
  }

  public static create(amount: number, currency: string = 'BRL'): Money {
    return new Money(amount, currency);
  }

  public add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error('Cannot add money with different currencies.');
    }
    
    return new Money(this.amount + other.amount, this.currency);
  }
}
