/** Escape / outside-click dismiss for wallet menus — peeled from WalletBar. */
import { useEffect, type RefObject } from "react";

export function useWalletBarDismiss(
  rootRef: RefObject<HTMLDivElement | null>,
  menuOpen: boolean,
  rpcOpen: boolean,
  setMenuOpen: (v: boolean) => void,
  setRpcOpen: (v: boolean) => void,
) {
  useEffect(() => {
    if (!menuOpen && !rpcOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setRpcOpen(false);
      }
    }
    function onPointer(e: PointerEvent) {
      const el = rootRef.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) {
        setMenuOpen(false);
        setRpcOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen, rpcOpen, rootRef, setMenuOpen, setRpcOpen]);
}
