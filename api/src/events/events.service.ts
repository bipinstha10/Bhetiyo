import type {
  Event,
  EventDetails,
  EventsRepository,
} from "./events.interface.ts";

export function createEventsService(repository: EventsRepository) {
  return {
    async create(
      ownerId: string,
      { name, date }: EventDetails,
    ): Promise<Event> {
      return repository.create({ ownerId, name: name.trim(), date });
    },

    async list(ownerId: string): Promise<Event[]> {
      return repository.listByOwner(ownerId);
    },

    async get(ownerId: string, eventId: string): Promise<Event | null> {
      return repository.findOwned(ownerId, eventId);
    },
  };
}

export type EventsService = ReturnType<typeof createEventsService>;
