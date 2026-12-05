/** Blockscout v2 page helpers — peeled from archiveExplorer. */

export type V2Tx = {
  hash: string;
  timestamp?: string | null;
  result?: string | null;
  status?: string | null;
  raw_input?: string | null;
  value?: string | { value?: string } | null;
  from?: { hash?: string } | string | null;
  to?: { hash?: string } | string | null;
};

type PageParams = Record<string, string | number | boolean | null | undefined>;

function explorerV2Base(): string {
  if (typeof window !== "undefined" && window.location.port === "5177") {
    return "/pulse-api/v2";
  }
  return (
    (import.meta.env.VITE_PULSE_EXPLORER_V2 as string | undefined) ||
    "https://api.scan.pulsechain.com/api/v2"
  );
}

export function fromHash(tx: V2Tx): string {
  if (!tx.from) return "";
  if (typeof tx.from === "string") return tx.from.toLowerCase();
  return (tx.from.hash || "").toLowerCase();
}

export function txValueWei(tx: V2Tx): bigint {
  const raw =
    typeof tx.value === "string"
      ? tx.value
      : tx.value && typeof tx.value === "object"
        ? tx.value.value
        : undefined;
  if (!raw) return 0n;
  try {
    return BigInt(raw);
  } catch {
    return 0n;
  }
}

function pageQuery(params?: PageParams | null): string {
  if (!params) return "";
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `&${s}` : "";
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function isRetryableExplorer(err: unknown): boolean {
  if (err instanceof Error) {
    if (err.name === "AbortError") return true;
    const m = err.message || "";
    if (/aborted|timeout|Failed to fetch|NetworkError|HTTP 5\d\d/i.test(m)) {
      return true;
    }
  }
  return false;
}

async function fetchAddressTxPageOnce(
  address: string,
  opts: { limit: number; pageParams?: PageParams | null },
): Promise<{ items: V2Tx[]; next: PageParams | null }> {
  const url = `${explorerV2Base()}/addresses/${address}/transactions?limit=${opts.limit}${pageQuery(opts.pageParams)}`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`Explorer HTTP ${res.status}`);
    const body = (await res.json()) as {
      items?: V2Tx[];
      next_page_params?: PageParams | null;
      message?: string;
    };
    if (!Array.isArray(body.items)) {
      throw new Error(body.message || "Explorer returned no txs");
    }
    return {
      items: body.items,
      next: body.next_page_params ?? null,
    };
  } finally {
    clearTimeout(timer);
  }
}

/** One explorer page with backoff — timeouts/5xx retry; 4xx fail fast. */
export async function fetchAddressTxPage(
  address: string,
  opts: { limit: number; pageParams?: PageParams | null },
): Promise<{ items: V2Tx[]; next: PageParams | null }> {
  const attempts = 3;
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fetchAddressTxPageOnce(address, opts);
    } catch (e) {
      last = e;
      if (!isRetryableExplorer(e) || i === attempts - 1) throw e;
      await sleep(400 * (i + 1) * (i + 1));
    }
  }
  throw last instanceof Error ? last : new Error(String(last));
}
