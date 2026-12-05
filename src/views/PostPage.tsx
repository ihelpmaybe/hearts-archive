import { useArchiveUi } from "../archiveUi";
import { PostWritePreview } from "./PostWritePreview";
import { PostComposeForm } from "./PostComposeForm";
import { PostPageIncomplete } from "./PostPageIncomplete";

/** Extracted view — state lives in App via ArchiveUiProvider. */
export function PostPage() {
  const ui = useArchiveUi();

  return (
    <section className="panel page">
      <button
        type="button"
        className="ghost edition-back"
        onClick={() => {
          ui.setWriteMode("compose");
          ui.setTab("library");
        }}
      >
        ← Back to edition
      </button>
      {ui.incomplete && (
        <PostPageIncomplete
          incomplete={ui.incomplete}
          publishing={ui.publishing}
          prepared={ui.prepared}
          walletClient={ui.walletClient}
          walletUiOff={ui.walletUiOff}
          isConnected={ui.isConnected}
          wrongChain={ui.wrongChain}
          deskFace={ui.deskFace}
          setPubError={ui.setPubError}
          runPublish={ui.runPublish}
          setIncomplete={ui.setIncomplete}
          setChunks={ui.setChunks}
          setTitle={ui.setTitle}
          setBodyText={ui.setBodyText}
          setPictureText={ui.setPictureText}
          setTagsRaw={ui.setTagsRaw}
          setSummary={ui.setSummary}
          setLang={ui.setLang}
          setLicense={ui.setLicense}
          setReplaces={ui.setReplaces}
        />
      )}
      {ui.writeMode === "preview" ? (
        <PostWritePreview
          title={ui.title}
          summary={ui.summary}
          pictureText={ui.pictureText}
          bodyText={ui.bodyText}
          telegram={ui.telegram}
          twitter={ui.twitter}
          tipWallet={ui.tipWallet}
          address={ui.address}
          prepared={ui.prepared}
          publishing={ui.publishing}
          chunks={ui.chunks}
          pubError={ui.pubError}
          walletUiOff={ui.walletUiOff}
          isConnected={ui.isConnected}
          setWriteMode={ui.setWriteMode}
          clickPublish={ui.clickPublish}
        />
      ) : (
        <PostComposeForm
          title={ui.title}
          setTitle={ui.setTitle}
          pictureText={ui.pictureText}
          setPictureText={ui.setPictureText}
          bodyText={ui.bodyText}
          setBodyText={ui.setBodyText}
          asciiPromptMsg={ui.asciiPromptMsg}
          setAsciiPromptMsg={ui.setAsciiPromptMsg}
          prepared={ui.prepared}
          gasHint={ui.gasHint}
          shortFunds={ui.shortFunds}
          bidForDay={ui.bidForDay}
          setBidForDay={ui.setBidForDay}
          minOpenDay={ui.minOpenDay}
          maxOpenDay={ui.maxOpenDay}
          publishSource={ui.publishSource}
          previewLocalPost={ui.previewLocalPost}
          publishing={ui.publishing}
          chunks={ui.chunks}
          clickPublish={ui.clickPublish}
          walletUiOff={ui.walletUiOff}
          isConnected={ui.isConnected}
          canRetry={ui.canRetry}
          walletClient={ui.walletClient}
          runPublish={ui.runPublish}
          resetCompose={ui.resetCompose}
          a1PriceHint={ui.a1PriceHint}
          wrongChain={ui.wrongChain}
          pubError={ui.pubError}
          summary={ui.summary}
          setSummary={ui.setSummary}
          tagsRaw={ui.tagsRaw}
          setTagsRaw={ui.setTagsRaw}
          lang={ui.lang}
          setLang={ui.setLang}
          license={ui.license}
          setLicense={ui.setLicense}
          telegram={ui.telegram}
          setTelegram={ui.setTelegram}
          twitter={ui.twitter}
          setTwitter={ui.setTwitter}
          tipWallet={ui.tipWallet}
          setTipWallet={ui.setTipWallet}
          replaces={ui.replaces}
          setReplaces={ui.setReplaces}
          lastManifest={ui.lastManifest}
          setWriteMode={ui.setWriteMode}
          setTab={ui.setTab}
          load={ui.load}
        />
      )}
    </section>
  );
}
