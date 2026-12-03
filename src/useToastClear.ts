import { useEffect } from "react";

/** Auto-clear toast / status strings after a delay. */
export function useAutoClearToast(
  value: string | null,
  clear: () => void,
  ms: number,
) {
  useEffect(() => {
    if (!value) return;
    const t = window.setTimeout(() => clear(), ms);
    return () => window.clearTimeout(t);
  }, [value, clear, ms]);
}

export function useArchiveToastClears(hooks: {
  citeMsg: string | null;
  setCiteMsg: (v: string | null) => void;
  likeOk: string | null;
  setLikeOk: (v: string | null) => void;
  tipOk: string | null;
  setTipOk: (v: string | null) => void;
  backupMsg: string | null;
  setBackupMsg: (v: string | null) => void;
  frontOk: string | null;
  setFrontOk: (v: string | null) => void;
}) {
  const {
    citeMsg,
    setCiteMsg,
    likeOk,
    setLikeOk,
    tipOk,
    setTipOk,
    backupMsg,
    setBackupMsg,
    frontOk,
    setFrontOk,
  } = hooks;
  useAutoClearToast(citeMsg, () => setCiteMsg(null), 2200);
  useAutoClearToast(likeOk, () => setLikeOk(null), 3200);
  useAutoClearToast(tipOk, () => setTipOk(null), 3200);
  useAutoClearToast(backupMsg, () => setBackupMsg(null), 4000);
  useAutoClearToast(frontOk, () => setFrontOk(null), 8000);
}