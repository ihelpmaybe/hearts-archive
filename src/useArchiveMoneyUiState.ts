import { useState } from "react";
import { loadRecentTipTokens } from "./tipTokens";
import { type FrontBidEntry, type LikeEntry } from "./archive";
import { loadLocalFronts } from "./frontsLocal";
import { isRetiredFront } from "./retiredFront";
import { shiftUtcDay, utcTodayKey } from "./editions";

/** Tip / like / A1 chrome state — peeled out of App. */
export function useArchiveMoneyUiState() {
  const [tipAmount, setTipAmount] = useState("1");
  const [tipTokenId, setTipTokenId] = useState("PLS");
  const [tipCustom, setTipCustom] = useState("");
  const [tipping, setTipping] = useState(false);
  const [tipError, setTipError] = useState<string | null>(null);
  const [tipOk, setTipOk] = useState<string | null>(null);
  const [likes, setLikes] = useState<LikeEntry[]>([]);
  const [fronts, setFronts] = useState<FrontBidEntry[]>(() =>
    loadLocalFronts().filter((b) => !isRetiredFront(b)),
  );
  const [liking, setLiking] = useState(false);
  const [likeError, setLikeError] = useState<string | null>(null);
  const [frontAmount, setFrontAmount] = useState("10");
  const [fronting, setFronting] = useState(false);
  const [frontError, setFrontError] = useState<string | null>(null);
  const [frontOk, setFrontOk] = useState<string | null>(null);
  const [recentTips, setRecentTips] = useState<`0x${string}`[]>(() =>
    loadRecentTipTokens(),
  );
  const [likesRefreshing, setLikesRefreshing] = useState(false);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [likeOk, setLikeOk] = useState<string | null>(null);
  const [bidForDay, setBidForDay] = useState(() =>
    shiftUtcDay(utcTodayKey(), 1),
  );

  return {
    tipAmount,
    setTipAmount,
    tipTokenId,
    setTipTokenId,
    tipCustom,
    setTipCustom,
    tipping,
    setTipping,
    tipError,
    setTipError,
    tipOk,
    setTipOk,
    likes,
    setLikes,
    fronts,
    setFronts,
    liking,
    setLiking,
    likeError,
    setLikeError,
    frontAmount,
    setFrontAmount,
    fronting,
    setFronting,
    frontError,
    setFrontError,
    frontOk,
    setFrontOk,
    recentTips,
    setRecentTips,
    likesRefreshing,
    setLikesRefreshing,
    backupMsg,
    setBackupMsg,
    likeOk,
    setLikeOk,
    bidForDay,
    setBidForDay,
  };
}
