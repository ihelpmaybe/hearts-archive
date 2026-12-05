/** Search filter controls — peeled from AppRailSearch. */
import type { DatePreset, SearchScope, SearchSort } from "./search";
import type { AppRailSearchProps } from "./AppRailSearch";

export function AppRailSearchFilters(p: AppRailSearchProps) {
  return (
    <>
      <button
        type="button"
        className="primary mobile-tools-done"
        onClick={() => p.setMobileToolsOpen(false)}
      >
        Done
      </button>
      <input
        className="grow"
        type="text"
        placeholder="Search…"
        value={p.filter}
        onChange={(e) => p.setFilter(e.target.value)}
        spellCheck={false}
        style={{ maxWidth: "100%", flex: "1 1 14rem" }}
      />
      {p.hasActiveSearch && (
        <button type="button" className="ghost" onClick={p.clearSearch}>
          Clear
        </button>
      )}
      <select
        value={p.typeFilter}
        onChange={(e) => p.setTypeFilter(e.target.value)}
        aria-label="Type"
      >
        <option value="text">text</option>
        <option value="all">all (feed)</option>
        <option value="json">json</option>
        <option value="html">html</option>
        <option value="other">other</option>
      </select>
      <select
        value={p.sortBy}
        onChange={(e) => p.setSortBy(e.target.value as SearchSort)}
        aria-label="Sort"
      >
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="title">Title</option>
        <option value="author">Author</option>
      </select>
      <select
        value={p.datePreset}
        onChange={(e) => p.setDatePreset(e.target.value as DatePreset)}
        aria-label="Date"
      >
        <option value="all">Any time</option>
        <option value="7d">7d</option>
        <option value="30d">30d</option>
      </select>
      <select
        value={p.scope}
        onChange={(e) => p.setScope(e.target.value as SearchScope)}
        aria-label="Scope"
      >
        <option value="all">All</option>
        <option value="local">Local</option>
      </select>
      <input
        type="text"
        placeholder="Author 0x…"
        value={p.authorInput}
        onChange={(e) => p.setAuthorInput(e.target.value.trim())}
        spellCheck={false}
      />
    </>
  );
}
