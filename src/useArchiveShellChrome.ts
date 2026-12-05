/** Tab / edition / lab / mobile tools chrome — peeled from App. */
import { useEffect, useState } from "react";
import {
  shiftUtcDay,
  utcTodayKey,
  type EditionView,
} from "./editions";
import { isLabMode } from "./labMode";

export function useArchiveShellChrome() {
  const [offline, setOffline] = useState(
    () => typeof navigator !== "undefined" && navigator.onLine === false,
  );
  const [labNote, setLabNote] = useState<string | undefined>();
  const [labOn, setLabOn] = useState(() => isLabMode());
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [tab, setTab] = useState<"library" | "post">(() => {
    try {
      const t = sessionStorage.getItem("hearts-archive-tab");
      if (t === "post" || t === "library") return t;
    } catch {
      /* */
    }
    return "library";
  });
  const [editionDay, setEditionDay] = useState<EditionView>(() =>
    shiftUtcDay(utcTodayKey(), 1),
  );
  const [paperPage, setPaperPage] = useState("A");

  useEffect(() => {
    try {
      sessionStorage.setItem("hearts-archive-tab", tab);
    } catch {
      /* */
    }
  }, [tab]);

  return {
    offline,
    setOffline,
    labNote,
    setLabNote,
    labOn,
    setLabOn,
    mobileToolsOpen,
    setMobileToolsOpen,
    tab,
    setTab,
    editionDay,
    setEditionDay,
    paperPage,
    setPaperPage,
  };
}
