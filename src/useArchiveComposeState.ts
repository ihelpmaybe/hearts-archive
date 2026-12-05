import { useState } from "react";
import type { Hash } from "viem";
import type { ChunkProgress, PreparedPublish } from "./protocol";
import type { IncompletePublish } from "./incomplete";
import { loadIncomplete } from "./incomplete";

/** Compose / publish UI state — peeled out of App. */
export function useArchiveComposeState() {
  const [bodyText, setBodyText] = useState("");
  const [pictureText, setPictureText] = useState("");
  const [asciiPromptMsg, setAsciiPromptMsg] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [tagsRaw, setTagsRaw] = useState("");
  const [summary, setSummary] = useState("");
  const [lang, setLang] = useState("");
  const [license, setLicense] = useState("");
  const [replaces, setReplaces] = useState("");
  const [telegram, setTelegram] = useState("");
  const [twitter, setTwitter] = useState("");
  const [tipWallet, setTipWallet] = useState("");
  const [prepared, setPrepared] = useState<PreparedPublish | null>(null);
  const [gasHint, setGasHint] = useState<string | null>(null);
  const [costWei, setCostWei] = useState<bigint | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [pubError, setPubError] = useState<string | null>(null);
  const [chunks, setChunks] = useState<ChunkProgress[]>([]);
  const [lastManifest, setLastManifest] = useState<Hash | null>(null);
  const [writeMode, setWriteMode] = useState<"compose" | "preview">("compose");
  const [incomplete, setIncomplete] = useState<IncompletePublish | null>(() =>
    loadIncomplete(),
  );
  const [draftHydrated, setDraftHydrated] = useState(false);

  return {
    bodyText,
    setBodyText,
    pictureText,
    setPictureText,
    asciiPromptMsg,
    setAsciiPromptMsg,
    title,
    setTitle,
    tagsRaw,
    setTagsRaw,
    summary,
    setSummary,
    lang,
    setLang,
    license,
    setLicense,
    replaces,
    setReplaces,
    telegram,
    setTelegram,
    twitter,
    setTwitter,
    tipWallet,
    setTipWallet,
    prepared,
    setPrepared,
    gasHint,
    setGasHint,
    costWei,
    setCostWei,
    publishing,
    setPublishing,
    pubError,
    setPubError,
    chunks,
    setChunks,
    lastManifest,
    setLastManifest,
    writeMode,
    setWriteMode,
    incomplete,
    setIncomplete,
    draftHydrated,
    setDraftHydrated,
  };
}
