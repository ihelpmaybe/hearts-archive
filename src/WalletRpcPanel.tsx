/** Custom Pulse RPC editor — peeled from WalletBar. */

type Props = {
  rpcUrls: string[];
  rpcDraft: string;
  setRpcDraft: (v: string) => void;
  onSave: () => void;
  onReset: () => void;
  onClose: () => void;
};

export function WalletRpcPanel({
  rpcUrls,
  rpcDraft,
  setRpcDraft,
  onSave,
  onReset,
  onClose,
}: Props) {
  return (
    <div className="rpc-panel">
      <ul className="rpc-list">
        {rpcUrls.map((u) => (
          <li key={u}>
            <code>{u}</code>
          </li>
        ))}
      </ul>
      <div className="row">
        <input
          type="text"
          placeholder="https://…"
          value={rpcDraft}
          onChange={(e) => setRpcDraft(e.target.value)}
          spellCheck={false}
          aria-label="Custom Pulse RPC URL"
        />
        <button type="button" className="primary" onClick={onSave}>
          Save
        </button>
        <button type="button" className="ghost" onClick={onReset}>
          Reset
        </button>
        <button type="button" className="ghost" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
