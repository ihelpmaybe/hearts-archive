import { useArchiveUi } from "../archiveUi";
import { EmptyEdition } from "../EmptyEdition";
import { isLocalPreviewDoc } from "../uiBits";
import { LibraryMasthead } from "./LibraryMasthead";
import { LibraryBroadsheet } from "./LibraryBroadsheet";
import { LibraryFoot } from "./LibraryFoot";
import { LibraryPageChrome } from "./LibraryPageChrome";
import { LibraryPageReader } from "./LibraryPageReader";

/** Extracted view — state lives in App via ArchiveUiProvider. */
export function LibraryPage() {
  const ui = useArchiveUi();
  const readingLocal = !!(ui.doc && !isLocalPreviewDoc(ui.doc.from));
  const showBrowse = !(ui.doc && !isLocalPreviewDoc(ui.doc.from));

  return (
    <>
      {!ui.doc && (
        <LibraryMasthead
          editionCursorKey={ui.editionCursorKey}
          todayKey={ui.todayKey}
          pastDisplayKey={ui.pastDisplayKey}
          futureDisplayKey={ui.futureDisplayKey}
          formatEditionShort={ui.formatEditionShort}
          stepEditionPast={ui.stepEditionPast}
          stepEditionFuture={ui.stepEditionFuture}
          pickEditionDay={ui.pickEditionDay}
        />
      )}
      <section className="panel page library-page">
        <LibraryPageChrome
          incomplete={ui.incomplete}
          publishing={ui.publishing}
          browseError={ui.browseError}
          frontOk={ui.frontOk}
          frontError={ui.frontError}
          showFrontStatus={showBrowse}
          labNote={ui.labNote}
          labOn={ui.labOn}
          setTab={ui.setTab}
          setWriteMode={ui.setWriteMode}
          setIncomplete={ui.setIncomplete}
          setChunks={ui.setChunks}
        />

        {showBrowse && !ui.reading && (
          <>
            {ui.filtered.length === 0 ? (
              <EmptyEdition
                deskFace={ui.deskFace}
                syncing={ui.browsing}
                mode={ui.hasActiveSearch ? "search" : "cold"}
                onClearSearch={
                  ui.hasActiveSearch ? () => ui.clearSearch() : undefined
                }
                onWrite={() => {
                  ui.setWriteMode("compose");
                  ui.setTab("post");
                }}
                onSync={() => void ui.refreshLibrary({ mode: "manual" })}
              />
            ) : (
              <LibraryBroadsheet
                hasSectionA={ui.hasSectionA}
                insideBands={ui.insideBands}
                editionOpen={ui.editionOpen}
                press={ui.press}
                sectionPages={ui.sectionPages}
                activePage={ui.activePage}
                setPaperPage={ui.setPaperPage}
                a2Slot={ui.a2Slot}
                a3Slot={ui.a3Slot}
                activeInside={ui.activeInside}
                leadPicture={ui.leadPicture}
                likeCounts={ui.likeCounts}
                load={ui.load}
              />
            )}
          </>
        )}

        <LibraryPageReader />
        {!readingLocal && (
          <LibraryFoot
            showMascot={!ui.press.lead && ui.filtered.length === 0}
            faqOnly={!!(ui.press.lead || ui.filtered.length > 0)}
          />
        )}
      </section>
    </>
  );
}
