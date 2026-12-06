import { TypeCutPicture } from "../TypeCutPicture";
import { normalizeTypeCut } from "../typeCut";
import { copyAsciiArtPrompt } from "../asciiArtPrompt";
import { PostComposeSide } from "./PostComposeSide";
import type { Hash } from "viem";

export type PostComposeFormProps = {
  title: string;
  setTitle: (v: string) => void;
  pictureText: string;
  setPictureText: (v: string) => void;
  bodyText: string;
  setBodyText: (v: string) => void;
  asciiPromptMsg: string | null;
  setAsciiPromptMsg: (v: string | null) => void;
  prepared: {
    originalBytes: number;
    encoding: string;
    savedPct: number;
    parts: unknown[];
  } | null;
  gasHint: string | null;
  shortFunds: boolean;
  bidForDay: string;
  setBidForDay: (d: string) => void;
  minOpenDay: string;
  maxOpenDay: string;
  publishSource: unknown;
  previewLocalPost: () => void;
  publishing: boolean;
  chunks: { index: number; total: number; status: string }[];
  clickPublish: () => void;
  walletUiOff: boolean;
  isConnected: boolean;
  canRetry: boolean;
  walletClient: unknown;
  runPublish: (retry: boolean) => void | Promise<void>;
  resetCompose: () => void;
  a1PriceHint: string;
  wrongChain: boolean;
  pubError: string | null;
  summary: string;
  setSummary: (v: string) => void;
  tagsRaw: string;
  setTagsRaw: (v: string) => void;
  lang: string;
  setLang: (v: string) => void;
  license: string;
  setLicense: (v: string) => void;
  telegram: string;
  setTelegram: (v: string) => void;
  twitter: string;
  setTwitter: (v: string) => void;
  tipWallet: string;
  setTipWallet: (v: string) => void;
  replaces: string;
  setReplaces: (v: string) => void;
  lastManifest: Hash | null;
  setWriteMode: (m: "compose" | "preview") => void;
  setTab: (t: "library" | "post") => void;
  load: (hash: Hash | string) => void | Promise<void>;
};

/** Write compose layout — title / picture / body + Ready / Details side. */
export function PostComposeForm(p: PostComposeFormProps) {
  return (
    <div className="post-layout">
      <div className="post-compose">
        <div className="row">
          <input
            type="text"
            placeholder="Title · max 72 chars"
            maxLength={72}
            value={p.title}
            onChange={(e) => p.setTitle(e.target.value)}
          />
        </div>
        <div className="compose-picture">
          <div className="compose-picture-head">
            <p className="meta type-cut-hint">
              Picture (type cut) — optional · paste ASCII · click to edit
            </p>
            <button
              type="button"
              className="ghost"
              onClick={() => {
                void (async () => {
                  try {
                    await copyAsciiArtPrompt();
                    p.setAsciiPromptMsg(
                      "Prompt copied — paste into any AI with your image",
                    );
                  } catch {
                    p.setAsciiPromptMsg(
                      "Copy failed — open /ascii-art-prompt.txt",
                    );
                  }
                })();
              }}
            >
              Copy AI prompt
            </button>
          </div>
          {p.asciiPromptMsg && <p className="meta">{p.asciiPromptMsg}</p>}
          <textarea
            className={
              p.pictureText.trim()
                ? "type-cut-paste compose-paste has-art"
                : "type-cut-paste compose-paste"
            }
            rows={
              p.pictureText.trim()
                ? Math.min(
                    28,
                    Math.max(8, p.pictureText.split("\n").length + 2),
                  )
                : 3
            }
            spellCheck={false}
            wrap="off"
            placeholder="Paste ASCII here, then click and edit by hand…"
            aria-label="ASCII picture — editable"
            value={p.pictureText}
            onPaste={(e) => {
              const text = e.clipboardData.getData("text");
              if (!text.trim()) return;
              e.preventDefault();
              p.setPictureText(normalizeTypeCut(text));
            }}
            onChange={(e) => p.setPictureText(e.target.value)}
            onBlur={() => {
              if (p.pictureText.trim()) {
                p.setPictureText(normalizeTypeCut(p.pictureText));
              }
            }}
          />
          {p.pictureText.trim() ? (
            <>
              <TypeCutPicture
                text={p.pictureText}
                className="compose-picture-fit"
              />
              <button
                type="button"
                className="ghost"
                onClick={() => p.setPictureText("")}
              >
                Remove picture
              </button>
            </>
          ) : null}
        </div>
        <textarea
          placeholder="Body — story text below the picture…"
          value={p.bodyText}
          onChange={(e) => p.setBodyText(e.target.value)}
          rows={12}
        />
      </div>
      <PostComposeSide {...p} />
    </div>
  );
}

