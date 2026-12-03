"""Split src/styles.css into styles/{base,chrome,paper,shell}.css on rule boundaries."""
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "src"
src = root / "styles.css"
text = src.read_text(encoding="utf-8")
# Refuse to split an aggregator — restore monolith first.
if text.lstrip().startswith("@import"):
    raise SystemExit("styles.css is already an aggregator; restore monolith first")

lines = text.splitlines(keepends=True)
# Cuts inclusive 1-based end; start of next section must be a selector/comment.
cuts = [
    ("styles/base.css", 1, 282),  # :root … before thin web chrome
    ("styles/chrome.css", 283, 1489),  # chrome + theme studio/picker
    ("styles/paper.css", 1490, 2696),  # A1 / paper / reader through .reader-live
    ("styles/shell.css", 2697, len(lines)),  # boot-shell … mobile/faq/PWA
]

(root / "styles").mkdir(exist_ok=True)
for name, a, b in cuts:
    chunk = "".join(lines[a - 1 : b])
    # Sanity: chunk should not start mid-rule (leading spaces only on props).
    first = next((ln for ln in chunk.splitlines() if ln.strip()), "")
    if first.startswith((" ", "\t")) and not first.lstrip().startswith("/*"):
        raise SystemExit(f"{name}: cut starts mid-rule: {first!r}")
    out = root / name
    out.write_text(f"/* from styles.css L{a}-{b} */\n" + chunk, encoding="utf-8")
    print(name, "lines", len(chunk.splitlines()), "starts", first[:60])

agg = "\n".join(
    [
        '@import url("./styles/base.css");',
        '@import url("./styles/chrome.css");',
        '@import url("./styles/paper.css");',
        '@import url("./styles/shell.css");',
        "",
    ]
)
src.write_text(agg, encoding="utf-8")
print("aggregator ok")
