interface IEvent {
  readonly name: string;
  readonly payload: any;
  readonly occurredAt: Date;
}

interface IEventHandler<T extends IEvent> {
  handle(event: T): Promise<void>;
}

export { IEvent, IEventHandler };
