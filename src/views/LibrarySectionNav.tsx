/** Edition section letter nav — peeled from LibraryBroadsheet. */

type Props = {
  hasSectionA: boolean;
  insideBandsLen: number;
  editionOpen: boolean;
  hasLead: boolean;
  sectionPages: string[];
  activePage: string;
  setPaperPage: (letter: string) => void;
};

export function LibrarySectionNav({
  hasSectionA,
  insideBandsLen,
  editionOpen,
  hasLead,
  sectionPages,
  activePage,
  setPaperPage,
}: Props) {
  if (!(hasSectionA || insideBandsLen > 0 || (editionOpen && !hasLead))) {
    return null;
  }
  return (
    <nav className="section-pages" aria-label="Edition pages A B C">
      <span className="section-pages-kicker">Section</span>
      {(sectionPages.length ? sectionPages : ["A"]).map((letter) =>
        sectionPages.length > 1 ? (
          <button
            key={letter}
            type="button"
            className={
              letter === activePage
                ? "section-page-link is-active"
                : "section-page-link"
            }
            onClick={() => setPaperPage(letter)}
          >
            {letter}
          </button>
        ) : (
          <span key={letter} className="section-page-link is-active">
            {letter}
          </span>
        ),
      )}
      <span className="section-band-note">
        {activePage === "A"
          ? " · front · A1–A3"
          : activePage === "B"
            ? " · after A1–A3"
            : ` · continues after ${String.fromCharCode(activePage.charCodeAt(0) - 1)}`}
      </span>
    </nav>
  );
}
