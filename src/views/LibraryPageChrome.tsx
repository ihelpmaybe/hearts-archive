/** Incomplete / status / lab banners — peeled from LibraryPage. */
import type { Dispatch, SetStateAction } from "react";
import { IncompleteRail } from "../IncompleteRail";
import { clearIncomplete } from "../incomplete";
import type { IncompletePublish } from "../incomplete";
import type { ChunkProgress } from "../protocol";

type Props = {
  incomplete: IncompletePublish | null;
  publishing: boolean;
  browseError: string | null;
  frontOk: string | null;
  frontError: string | null;
  showFrontStatus: boolean;
  labNote: string | null;
  labOn: boolean;
  setTab: (t: "library" | "post") => void;
  setWriteMode: (m: "compose" | "preview") => void;
  setIncomplete: Dispatch<SetStateAction<IncompletePublish | null>>;
  setChunks: Dispatch<SetStateAction<ChunkProgress[]>>;
};

export function LibraryPageChrome(p: Props) {
  return (
    <>
      {p.incomplete && (
        <IncompleteRail
          incomplete={p.incomplete}
          publishing={p.publishing}
          canRetry={false}
          shaMismatch={false}
          onRetry={() => {
            p.setTab("post");
            p.setWriteMode("compose");
          }}
          onGiveUp={() => {
            clearIncomplete();
            p.setIncomplete(null);
            p.setChunks([]);
          }}
          onOpenPost={() => {
            p.setTab("post");
            p.setWriteMode("compose");
          }}
        />
      )}
      {p.browseError && <p className="status bad">{p.browseError}</p>}
      {p.showFrontStatus && (
        <>
          {p.frontOk && <p className="status ok">{p.frontOk}</p>}
          {p.frontError && <p className="status bad">{p.frontError}</p>}
        </>
      )}
      {p.labNote && p.labOn && <p className="meta lab-banner">{p.labNote}</p>}
    </>
  );
}
