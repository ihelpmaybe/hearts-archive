/** Draft hydrate wiring — peeled from App. */
import { useArchiveDraft } from "./useArchiveDraft";
import type { useArchiveComposeState } from "./useArchiveComposeState";
import type { useArchiveShellChrome } from "./useArchiveShellChrome";

export function useArchiveAppDraft(
  c: ReturnType<typeof useArchiveComposeState>,
  sh: ReturnType<typeof useArchiveShellChrome>,
) {
  useArchiveDraft({
    draftHydrated: c.draftHydrated,
    setDraftHydrated: c.setDraftHydrated,
    setIncomplete: c.setIncomplete,
    setTitle: c.setTitle,
    setTagsRaw: c.setTagsRaw,
    setSummary: c.setSummary,
    setLang: c.setLang,
    setLicense: c.setLicense,
    setReplaces: c.setReplaces,
    setChunks: c.setChunks,
    setBodyText: c.setBodyText,
    setPictureText: c.setPictureText,
    setTelegram: c.setTelegram,
    setTwitter: c.setTwitter,
    setTipWallet: c.setTipWallet,
    setTab: sh.setTab,
    setWriteMode: c.setWriteMode,
    title: c.title,
    tagsRaw: c.tagsRaw,
    summary: c.summary,
    lang: c.lang,
    license: c.license,
    replaces: c.replaces,
    bodyText: c.bodyText,
    pictureText: c.pictureText,
    telegram: c.telegram,
    twitter: c.twitter,
    tipWallet: c.tipWallet,
  });
}
