/** Stuck-publish IncompleteRail for Post — peeled from PostPage. */
import type { Dispatch, SetStateAction } from "react";
import { IncompleteRail } from "../IncompleteRail";
import { clearIncomplete } from "../incomplete";
import type { IncompletePublish } from "../incomplete";
import type { ChunkProgress, PreparedPublish } from "../protocol";

type Props = {
  incomplete: IncompletePublish;
  publishing: boolean;
  prepared: PreparedPublish | null;
  walletClient: unknown;
  walletUiOff: boolean;
  isConnected: boolean;
  wrongChain: boolean;
  deskFace: boolean;
  setPubError: (v: string | null) => void;
  runPublish: (resume: boolean) => Promise<void>;
  setIncomplete: Dispatch<SetStateAction<IncompletePublish | null>>;
  setChunks: Dispatch<SetStateAction<ChunkProgress[]>>;
  setTitle: (v: string) => void;
  setBodyText: (v: string) => void;
  setPictureText: (v: string) => void;
  setTagsRaw: (v: string) => void;
  setSummary: (v: string) => void;
  setLang: (v: string) => void;
  setLicense: (v: string) => void;
  setReplaces: (v: string) => void;
};

export function PostPageIncomplete(p: Props) {
  const { incomplete: row, prepared } = p;
  return (
    <IncompleteRail
      incomplete={row}
      publishing={p.publishing}
      canRetry={
        !!prepared &&
        prepared.sha256 === row.sha256 &&
        !!p.walletClient &&
        !p.walletUiOff &&
        p.isConnected &&
        !p.wrongChain
      }
      shaMismatch={!!prepared && prepared.sha256 !== row.sha256}
      onRetry={() => {
        if (p.walletUiOff || !p.walletClient) {
          p.setPubError(
            p.deskFace
              ? "Stuck publish needs the Press face + wallet to finish on-chain chunks."
              : "Connect on Pulse (and Switch network) to Retry the stuck publish.",
          );
          return;
        }
        void p.runPublish(true);
      }}
      onGiveUp={() => {
        clearIncomplete();
        p.setIncomplete(null);
        p.setChunks([]);
      }}
      onRestoreDraft={() => {
        p.setTitle(row.title || "");
        p.setBodyText(row.bodyText || "");
        p.setPictureText(row.pictureText || "");
        p.setTagsRaw(row.tagsRaw || "");
        p.setSummary(row.summary || "");
        p.setLang(row.lang || "");
        p.setLicense(row.license || "");
        p.setReplaces(row.replaces || "");
        p.setPubError(null);
      }}
    />
  );
}
