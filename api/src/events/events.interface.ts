export interface EventDetails {
  name: string;
  date: string;
}

export interface NewEvent extends EventDetails {
  ownerId: string;
}

export interface Event extends EventDetails {
  id: string;
  guestToken: string | null;
}

export interface EventsRepository {
  create(event: NewEvent): Promise<Event>;
  listByOwner(ownerId: string): Promise<Event[]>;
  findOwned(ownerId: string, eventId: string): Promise<Event | null>;
  update(
    ownerId: string,
    eventId: string,
    details: EventDetails,
    deleteFacesAfter: string,
  ): Promise<Event | null>;
  setGuestToken(
    ownerId: string,
    eventId: string,
    guestToken: string,
  ): Promise<boolean>;
  delete(ownerId: string, eventId: string): Promise<void>;
  findByGuestToken(guestToken: string): Promise<Event | null>;
}
