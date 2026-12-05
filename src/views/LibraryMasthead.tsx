import { openFaq } from "../FaqPanel";
import { shiftUtcDay } from "../editions";

export type LibraryMastheadProps = {
  editionCursorKey: string;
  todayKey: string;
  pastDisplayKey: string;
  futureDisplayKey: string;
  formatEditionShort: (day: string) => string;
  stepEditionPast: () => void;
  stepEditionFuture: () => void;
  pickEditionDay: (day: string) => void;
};

/** Day picker + nameplate — peels masthead chrome out of LibraryPage. */
export function LibraryMasthead({
  editionCursorKey,
  todayKey,
  pastDisplayKey,
  futureDisplayKey,
  formatEditionShort,
  stepEditionPast,
  stepEditionFuture,
  pickEditionDay,
}: LibraryMastheadProps) {
  return (
    <header className="masthead">
      <nav className="edition-day-nav" aria-label="Choose paper day">
        <p className="edition-day-caption">
          Which day’s paper?
          <span className="edition-day-hint">
            {" "}
            · tap Yesterday or Tomorrow to flip days
          </span>
        </p>
        <div
          className="ornament-bar ornament-bar--days"
          role="group"
          aria-label="Yesterday, today, tomorrow"
        >
          <button
            type="button"
            className={
              editionCursorKey < todayKey
                ? "edition-day-btn is-active"
                : "edition-day-btn"
            }
            onClick={stepEditionPast}
            aria-current={editionCursorKey < todayKey ? "date" : undefined}
            title={`${pastDisplayKey} · Final · tap again for earlier`}
          >
            <span className="edition-day-chev" aria-hidden="true">
              ‹
            </span>
            <span className="edition-day-stack">
              <span className="edition-day-label">
                {pastDisplayKey === shiftUtcDay(todayKey, -1)
                  ? "Yesterday"
                  : "Past"}
              </span>
              <span className="edition-day-date">
                {formatEditionShort(pastDisplayKey)}
              </span>
              <span className="edition-day-status">Printed</span>
            </span>
          </button>
          <button
            type="button"
            className={
              editionCursorKey === todayKey
                ? "edition-day-btn is-active"
                : "edition-day-btn"
            }
            onClick={() => pickEditionDay(todayKey)}
            aria-current={editionCursorKey === todayKey ? "date" : undefined}
            title={`${todayKey} · Final`}
          >
            <span className="edition-day-stack">
              <span className="edition-day-label">Today</span>
              <span className="edition-day-date">
                {formatEditionShort(todayKey)}
              </span>
              <span className="edition-day-status">Printed</span>
            </span>
          </button>
          <button
            type="button"
            className={
              editionCursorKey > todayKey
                ? "edition-day-btn is-active"
                : "edition-day-btn"
            }
            onClick={stepEditionFuture}
            aria-current={editionCursorKey > todayKey ? "date" : undefined}
            title={`${futureDisplayKey} · Open A1 · tap again for later`}
          >
            <span className="edition-day-stack">
              <span className="edition-day-label">
                {futureDisplayKey === shiftUtcDay(todayKey, 1)
                  ? "Tomorrow"
                  : "Next"}
              </span>
              <span className="edition-day-date">
                {formatEditionShort(futureDisplayKey)}
              </span>
              <span className="edition-day-status">Open bids</span>
            </span>
            <span className="edition-day-chev" aria-hidden="true">
              ›
            </span>
          </button>
        </div>
      </nav>
      <h1 className="nameplate">Heart’s Archive</h1>
      <p className="masthead-links meta">
        <button type="button" className="ghost linkish" onClick={openFaq}>
          FAQ
        </button>
        <span aria-hidden="true"> · </span>
        <a href="https://x.com/HeartsArc" target="_blank" rel="noreferrer">
          @HeartsArc
        </a>
      </p>
      <hr className="single-rule masthead-rule" />
    </header>
  );
}
