/** Compose preview / reset — peeled from archivePublish. */
import { packArticle } from "./articleFormat";
import { clearDraft } from "./drafts";
import type { PublishHost } from "./archivePublishHost";

export function previewLocalPost(h: PublishHost) {
  const packed = packArticle(h.pictureText, h.bodyText);
  if (!packed.trim() || packed === " ") {
    h.setPubError("Add a picture and/or body first.");
    return;
  }
  h.setPubError(null);
  h.setWriteMode("preview");
}

export function resetCompose(h: PublishHost) {
  clearDraft();
  h.setWriteMode("compose");
  h.setTitle("");
  h.setBodyText("");
  h.setPictureText("");
  h.setTagsRaw("");
  h.setSummary("");
  h.setLang("");
  h.setLicense("");
  h.setReplaces("");
  h.setTelegram("");
  h.setTwitter("");
  h.setTipWallet("");
  h.setChunks([]);
  h.setPubError(null);
}
