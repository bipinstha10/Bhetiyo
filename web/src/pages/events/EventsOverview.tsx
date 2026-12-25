import { useState } from "react";
import { generatePath, Link } from "react-router";
import type { OwnedEvent } from "../../api/events.ts";
import { formatDate } from "../../format-date.ts";
import { EVENT_ROUTE } from "../../routes.constants.ts";
import { TEXT } from "../../text.ts";
import {
  getGuestAccess,
  searchEvents,
  summarizeEvents,
} from "./event-summary.ts";

function eventPath({ id }: OwnedEvent): string {
  return generatePath(EVENT_ROUTE, { eventId: id });
}

export function EventsOverview({ events }: { events: OwnedEvent[] }) {
  const [search, setSearch] = useState("");
  const { total, upcoming, open, next } = summarizeEvents(events);
  const found = searchEvents(events, search);

  return (
    <>
      <dl className="stats">
        <div>
          <dt>{TEXT.dashboard.total}</dt>
          <dd>{total}</dd>
        </div>
        <div>
          <dt>{TEXT.dashboard.upcoming}</dt>
          <dd>{upcoming}</dd>
        </div>
        <div>
          <dt>{TEXT.dashboard.open}</dt>
          <dd>{open}</dd>
        </div>
      </dl>

      {next && (
        <Link className="next-event" to={eventPath(next)}>
          <span>{TEXT.dashboard.next}</span>
          <strong>{next.name}</strong>
          <span>{formatDate(next.date)}</span>
        </Link>
      )}

      <section className="event-list" aria-labelledby="event-list-heading">
        <div className="event-list-header">
          <h2 id="event-list-heading">{TEXT.dashboard.all}</h2>
          <input
            type="search"
            value={search}
            placeholder={TEXT.dashboard.search}
            aria-label={TEXT.dashboard.search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {found.length === 0 ? (
          <p className="lead" role="status">
            {TEXT.dashboard.noMatch}
          </p>
        ) : (
          <ul>
            {found.map((event) => {
              const access = getGuestAccess(event);

              return (
                <li key={event.id}>
                  <Link to={eventPath(event)}>
                    <strong>{event.name}</strong>
                    <span>{formatDate(event.date)}</span>
                    <span className={`access access-${access}`}>
                      {TEXT.dashboard.access[access]}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
