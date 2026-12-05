/** Library search / filter chrome — peeled from App. */
import { useState } from "react";
import type { DatePreset, SearchScope, SearchSort } from "./search";

export function useArchiveSearchState() {
  const [filter, setFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("text");
  const archiveOnly = true;
  const searchBodies = true;
  const [sortBy, setSortBy] = useState<SearchSort>("newest");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [scope, setScope] = useState<SearchScope>("all");
  const [authorInput, setAuthorInput] = useState("");
  const [hashInput, setHashInput] = useState("");

  const hasActiveSearch =
    !!filter.trim() ||
    typeFilter !== "text" ||
    datePreset !== "all" ||
    scope !== "all" ||
    sortBy !== "newest";

  function clearSearch() {
    setFilter("");
    setTypeFilter("text");
    setDatePreset("all");
    setScope("all");
    setSortBy("newest");
    setAuthorInput("");
  }

  return {
    filter,
    setFilter,
    typeFilter,
    setTypeFilter,
    archiveOnly,
    searchBodies,
    sortBy,
    setSortBy,
    datePreset,
    setDatePreset,
    scope,
    setScope,
    authorInput,
    setAuthorInput,
    hashInput,
    setHashInput,
    hasActiveSearch,
    clearSearch,
  };
}
