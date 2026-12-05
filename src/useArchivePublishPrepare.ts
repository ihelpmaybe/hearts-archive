import { useEffect, useMemo } from "react";
import { packArticle } from "./articleFormat";
import {
  estimatePublishCostLocal,
  parseTags,
  preparePublishPayload,
  type PreparedPublish,
} from "./protocol";

/** Build File from compose + estimate gas while typing. */
export function useArchivePublishPrepare(opts: {
  pictureText: string;
  bodyText: string;
  title: string;
  tagsRaw: string;
  summary: string;
  lang: string;
  license: string;
  replaces: string;
  telegram: string;
  twitter: string;
  tipWallet: string;
  setPrepared: (p: PreparedPublish | null) => void;
  setGasHint: (s: string | null) => void;
  setCostWei: (v: bigint | null) => void;
}) {
  const {
    pictureText,
    bodyText,
    title,
    tagsRaw,
    summary,
    lang,
    license,
    replaces,
    telegram,
    twitter,
    tipWallet,
    setPrepared,
    setGasHint,
    setCostWei,
  } = opts;

  const publishSource = useMemo(() => {
    const packed = packArticle(pictureText, bodyText);
    if (!packed.trim() || packed === " ") return null;
    const name =
      (title.trim() || "note").replace(/[^\w.-]+/g, "_").slice(0, 48) + ".txt";
    return new File([packed], name, { type: "text/plain;charset=utf-8" });
  }, [bodyText, pictureText, title]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!publishSource) {
        setPrepared(null);
        setGasHint(null);
        setCostWei(null);
        return;
      }
      try {
        const p = await preparePublishPayload(publishSource);
        if (cancelled) return;
        setPrepared(p);
        const est = estimatePublishCostLocal({
          prepared: p,
          meta: {
            title,
            tags: parseTags(tagsRaw),
            summary,
            lang,
            license,
            replaces,
            telegram,
            twitter,
            tipWallet,
          },
        });
        if (!cancelled) {
          setCostWei(est.wei);
          setGasHint(
            `~${est.txs} txs · ~${Number(est.pls).toPrecision(3)} PLS · free est` +
              (p.encoding === "gzip" ? ` · gzip −${p.savedPct}%` : ""),
          );
        }
      } catch (e) {
        if (!cancelled) {
          setPrepared(null);
          setCostWei(null);
          setGasHint(e instanceof Error ? e.message : String(e));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    publishSource,
    title,
    tagsRaw,
    summary,
    lang,
    license,
    replaces,
    telegram,
    twitter,
    tipWallet,
    setPrepared,
    setGasHint,
    setCostWei,
  ]);

  return publishSource;
}
