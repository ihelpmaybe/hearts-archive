import { pulsechain } from "wagmi/chains";
import { shortAddr } from "./walletBarUtils";
import { WalletConnectedMenu, WalletConnectMenu } from "./WalletMenus";
import { WalletRpcPanel } from "./WalletRpcPanel";
import { useWalletBarState } from "./useWalletBarState";
import { setPulseRpcUrl } from "./wagmi";

type Props = {
  onUseAsAuthor?: (address: string) => void;
};

export function WalletBar({ onUseAsAuthor }: Props) {
  const { rootRef, ...wb } = useWalletBarState();

  return (
    <div className="wallet-bar" ref={rootRef}>
      <div className="wallet-bar-main">
        {wb.isConnected && wb.address ? (
          <div className="wallet-chip-wrap">
            <button
              type="button"
              className={
                wb.wrongChain
                  ? "wallet-chip is-bad"
                  : wb.lowPls
                    ? "wallet-chip is-warn"
                    : "wallet-chip"
              }
              aria-expanded={wb.menuOpen}
              aria-haspopup="menu"
              aria-label={`Wallet ${shortAddr(wb.address)}${wb.wrongChain ? ", wrong network" : ""}${wb.lowPls ? ", low PLS" : ""}`}
              title={wb.address}
              onClick={() => {
                wb.setRpcOpen(false);
                wb.setMenuOpen((o) => !o);
              }}
            >
              <span className="wallet-chip-net">
                {wb.wrongChain ? "Wrong net" : "Pulse"}
              </span>
              <span className="wallet-chip-addr">{shortAddr(wb.address)}</span>
              <span className="wallet-chip-bal">
                {wb.balLoading && !wb.pls
                  ? "…"
                  : wb.pls != null
                    ? `${wb.pls} PLS`
                    : "—"}
              </span>
              {wb.lowPls ? <span className="wallet-chip-flag">Low</span> : null}
              <span className="wallet-chip-caret" aria-hidden>
                ▾
              </span>
            </button>
            {wb.menuOpen && (
              <WalletConnectedMenu
                address={wb.address}
                wrongChain={wb.wrongChain}
                switching={wb.switching}
                copied={wb.copied}
                onSwitch={() => wb.switchChain({ chainId: pulsechain.id })}
                onCopy={() => void wb.copyAddr()}
                onUseAsAuthor={onUseAsAuthor}
                onOpenRpc={() => {
                  wb.setMenuOpen(false);
                  wb.setRpcOpen(true);
                  wb.setRpcDraft(wb.rpcUrls[0] || "");
                }}
                onDisconnect={wb.disconnect}
                closeMenu={() => wb.setMenuOpen(false)}
              />
            )}
          </div>
        ) : (
          <div className="wallet-chip-wrap">
            <button
              type="button"
              className="primary"
              disabled={wb.isPending || wb.status === "connecting"}
              aria-expanded={wb.menuOpen}
              aria-haspopup="menu"
              aria-label="Connect Pulse wallet"
              onClick={() => {
                wb.setRpcOpen(false);
                wb.setMenuOpen((o) => !o);
              }}
            >
              {wb.isPending || wb.status === "connecting" ? "…" : "Connect"}
            </button>
            {wb.menuOpen && (
              <WalletConnectMenu
                connectors={wb.uniqueConnectors}
                isPending={wb.isPending}
                onConnect={(c) => {
                  wb.reset();
                  wb.connect(
                    { connector: c, chainId: pulsechain.id },
                    { onSuccess: () => wb.setMenuOpen(false) },
                  );
                }}
                onOpenRpc={() => {
                  wb.setMenuOpen(false);
                  wb.setRpcOpen(true);
                  wb.setRpcDraft(wb.rpcUrls[0] || "");
                }}
              />
            )}
          </div>
        )}
      </div>

      {(wb.connectError || wb.switchError) && (
        <p className="status bad">
          {(wb.connectError || wb.switchError)?.message?.split("\n")[0]}
        </p>
      )}

      {wb.rpcOpen && (
        <WalletRpcPanel
          rpcUrls={wb.rpcUrls}
          rpcDraft={wb.rpcDraft}
          setRpcDraft={wb.setRpcDraft}
          onSave={wb.saveRpc}
          onReset={() => {
            setPulseRpcUrl(null);
            window.location.reload();
          }}
          onClose={() => wb.setRpcOpen(false)}
        />
      )}
    </div>
  );
}
