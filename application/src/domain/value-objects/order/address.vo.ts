import { AddressProps } from '@domain/interfaces/order.interface';

export class Address {
  public readonly props: AddressProps;

  // O construtor é privado para forçar a criação através do método `create`
  private constructor(props: AddressProps) {
    this.props = Object.freeze(props); // Congela o objeto para garantir imutabilidade
  }

  // Método Fábrica: Ponto de entrada para criar um endereço válido
  public static create(props: AddressProps): Address {
    if (!props.street || !props.number || !props.neighborhood || !props.city || !props.state || !props.postalCode) {
      throw new Error('All address fields are required, except for complement.');
    }

    // Exemplo de uma validação de formato para o CEP brasileiro
    const postalCodeRegex = /^\d{5}-\d{3}$/;

    if (!postalCodeRegex.test(props.postalCode)) {
      throw new Error('Invalid postal code format. Expected format: XXXXX-XXX');
    }

    return new Address(props);
  }

  // --- Getters para acesso fácil e seguro ---

  get street(): string {
    return this.props.street;
  }

  get number(): string {
    return this.props.number;
  }

  get complement(): string | undefined {
    return this.props.complement;
  }

  get neighborhood(): string {
    return this.props.neighborhood;
  }

  get city(): string {
    return this.props.city;
  }

  get state(): string {
    return this.props.state;
  }
  
  get postalCode(): string {
    return this.props.postalCode;
  }

  // --- Métodos de Comportamento ---

  public toFormattedString(): string {
    let addressLine = `${this.street}, ${this.number}`;

    if (this.complement) {
      addressLine += ` - ${this.complement}`;
    }

    addressLine += `. ${this.neighborhood}, ${this.city} - ${this.state}. CEP: ${this.postalCode}`;
    return addressLine;
  }
}
