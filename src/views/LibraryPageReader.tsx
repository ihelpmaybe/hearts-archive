/** LibraryReader wiring from ArchiveUi — peeled from LibraryPage. */
import { useArchiveUi } from "../archiveUi";
import { isLocalPreviewDoc } from "../uiBits";
import { LibraryReader } from "./LibraryReader";

export function LibraryPageReader() {
  const ui = useArchiveUi();
  if (
    !(ui.doc || ui.reading || ui.readError) ||
    isLocalPreviewDoc(ui.doc?.from)
  ) {
    return null;
  }
  return (
    <LibraryReader
      doc={ui.doc}
      reading={ui.reading}
      readError={ui.readError}
      closeReader={ui.closeReader}
      likeCounts={ui.likeCounts}
      lastManifest={ui.lastManifest}
      setLastManifest={ui.setLastManifest}
      frontWinner={ui.frontWinner}
      copyCite={ui.copyCite}
      copyLink={ui.copyLink}
      address={ui.address}
      walletUiOff={ui.walletUiOff}
      readOnlyFace={ui.readOnlyFace}
      isConnected={ui.isConnected}
      wrongChain={ui.wrongChain}
      walletClient={ui.walletClient}
      publicClient={ui.publicClient}
      liking={ui.liking}
      likes={ui.likes}
      likeDoc={ui.likeDoc}
      likeError={ui.likeError}
      tipAmount={ui.tipAmount}
      tipTokenId={ui.tipTokenId}
      tipError={ui.tipError}
      tipping={ui.tipping}
      recentTips={ui.recentTips}
      setTipAmount={ui.setTipAmount}
      setTipTokenId={ui.setTipTokenId}
      setTipCustom={ui.setTipCustom}
      tipAuthor={ui.tipAuthor}
      bidForDay={ui.bidForDay}
      frontAmount={ui.frontAmount}
      fronting={ui.fronting}
      frontError={ui.frontError}
      minOpenDay={ui.minOpenDay}
      maxOpenDay={ui.maxOpenDay}
      setBidForDay={ui.setBidForDay}
      setEditionDay={ui.setEditionDay}
      setFrontAmount={ui.setFrontAmount}
      buyFrontPage={ui.buyFrontPage}
    />
  );
}
