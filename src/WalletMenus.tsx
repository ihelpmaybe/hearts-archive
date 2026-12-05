/** Connect / overflow menus — peeled from WalletBar. */
import type { Connector } from "wagmi";
import { pulsechain } from "wagmi/chains";
import { SCAN_ADDRESS } from "./protocol";
import { connectorLabel } from "./walletBarUtils";

type ConnectedProps = {
  address: string;
  wrongChain: boolean;
  switching: boolean;
  copied: boolean;
  onSwitch: () => void;
  onCopy: () => void;
  onUseAsAuthor?: (address: string) => void;
  onOpenRpc: () => void;
  onDisconnect: () => void;
  closeMenu: () => void;
};

export function WalletConnectedMenu({
  address,
  wrongChain,
  switching,
  copied,
  onSwitch,
  onCopy,
  onUseAsAuthor,
  onOpenRpc,
  onDisconnect,
  closeMenu,
}: ConnectedProps) {
  return (
    <div className="connect-menu wallet-overflow" role="menu">
      {wrongChain && (
        <button
          type="button"
          className="primary"
          disabled={switching}
          onClick={onSwitch}
        >
          {switching ? "…" : "Switch to Pulse"}
        </button>
      )}
      <button type="button" onClick={onCopy}>
        {copied ? "Copied" : "Copy address"}
      </button>
      <a
        className="ghost link-btn"
        href={SCAN_ADDRESS(address)}
        target="_blank"
        rel="noreferrer"
      >
        View on scan
      </a>
      {onUseAsAuthor && (
        <button
          type="button"
          onClick={() => {
            onUseAsAuthor(address);
            closeMenu();
          }}
        >
          Find as author
        </button>
      )}
      <button type="button" onClick={onOpenRpc}>
        RPC…
      </button>
      <button
        type="button"
        onClick={() => {
          closeMenu();
          onDisconnect();
        }}
      >
        Disconnect
      </button>
    </div>
  );
}

type ConnectProps = {
  connectors: Connector[];
  isPending: boolean;
  onConnect: (c: Connector) => void;
  onOpenRpc: () => void;
};

export function WalletConnectMenu({
  connectors,
  isPending,
  onConnect,
  onOpenRpc,
}: ConnectProps) {
  return (
    <div className="connect-menu" role="menu">
      {connectors.map((c) => (
        <button
          key={c.uid}
          type="button"
          disabled={isPending}
          onClick={() => onConnect(c)}
        >
          {connectorLabel(c.name)}
        </button>
      ))}
      {connectors.length === 0 && (
        <p className="meta" style={{ margin: 0, padding: "0.25rem" }}>
          No browser wallet found. Install MetaMask or Rabby, then refresh.
        </p>
      )}
      <button type="button" className="ghost" onClick={onOpenRpc}>
        RPC…
      </button>
    </div>
  );
}

export { pulsechain };
