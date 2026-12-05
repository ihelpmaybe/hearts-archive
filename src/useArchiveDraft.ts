import { useEffect } from "react";
import type { ChunkProgress } from "./protocol";
import { loadDraft, saveDraft } from "./drafts";
import { loadIncomplete, type IncompletePublish } from "./incomplete";

type DraftSetters = {
  draftHydrated: boolean;
  setDraftHydrated: (v: boolean) => void;
  setIncomplete: (v: IncompletePublish | null) => void;
  setTitle: (v: string) => void;
  setTagsRaw: (v: string) => void;
  setSummary: (v: string) => void;
  setLang: (v: string) => void;
  setLicense: (v: string) => void;
  setReplaces: (v: string) => void;
  setChunks: (v: ChunkProgress[]) => void;
  setBodyText: (v: string) => void;
  setPictureText: (v: string) => void;
  setTelegram: (v: string) => void;
  setTwitter: (v: string) => void;
  setTipWallet: (v: string) => void;
  setTab: (t: "library" | "post") => void;
  setWriteMode: (m: "compose" | "preview") => void;
  title: string;
  tagsRaw: string;
  summary: string;
  lang: string;
  license: string;
  replaces: string;
  bodyText: string;
  pictureText: string;
  telegram: string;
  twitter: string;
  tipWallet: string;
};

/** Hydrate incomplete/draft once, then autosave compose fields. */
export function useArchiveDraft(s: DraftSetters) {
  useEffect(() => {
    const stuck = loadIncomplete();
    if (stuck) {
      s.setIncomplete(stuck);
      s.setTitle(stuck.title);
      s.setTagsRaw(stuck.tagsRaw);
      s.setSummary(stuck.summary);
      s.setLang(stuck.lang);
      s.setLicense(stuck.license);
      s.setReplaces(stuck.replaces);
      s.setChunks(stuck.progress);
      if (stuck.bodyText != null) s.setBodyText(stuck.bodyText);
      if (stuck.pictureText != null) s.setPictureText(stuck.pictureText);
      s.setTab("post");
      s.setWriteMode("compose");
      s.setDraftHydrated(true);
      return;
    }
    const d = loadDraft();
    if (d) {
      s.setTitle(d.title || "");
      s.setTagsRaw(d.tagsRaw || "");
      s.setSummary(d.summary || "");
      s.setLang(d.lang || "");
      s.setLicense(d.license || "");
      s.setReplaces(d.replaces || "");
      s.setTelegram(d.telegram || "");
      s.setTwitter(d.twitter || "");
      s.setTipWallet(d.tipWallet || "");
      if (d.bodyText) s.setBodyText(d.bodyText);
      if (d.pictureText) s.setPictureText(d.pictureText);
    }
    s.setDraftHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hydrate once
  }, []);

  useEffect(() => {
    if (!s.draftHydrated) return;
    saveDraft({
      title: s.title,
      tagsRaw: s.tagsRaw,
      note: "",
      summary: s.summary,
      lang: s.lang,
      license: s.license,
      replaces: s.replaces,
      cw: false,
      bodyText: s.bodyText,
      pictureText: s.pictureText,
      telegram: s.telegram,
      twitter: s.twitter,
      tipWallet: s.tipWallet,
    });
  }, [
    s.draftHydrated,
    s.title,
    s.tagsRaw,
    s.summary,
    s.lang,
    s.license,
    s.replaces,
    s.bodyText,
    s.pictureText,
    s.telegram,
    s.twitter,
    s.tipWallet,
  ]);
}
