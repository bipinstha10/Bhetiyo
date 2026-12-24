export interface EventDetails {
  name: string;
  date: string;
}

export interface NewEvent extends EventDetails {
  ownerId: string;
}

export interface Event extends EventDetails {
  id: string;
}

export interface EventsRepository {
  create(event: NewEvent): Promise<Event>;
  listByOwner(ownerId: string): Promise<Event[]>;
  findOwned(ownerId: string, eventId: string): Promise<Event | null>;
}
