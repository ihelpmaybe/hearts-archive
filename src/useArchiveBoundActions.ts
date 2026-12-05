/** Publish + money action binders — peeled from App. */
import * as money from "./archiveMoney";
import * as pubApi from "./archivePublish";

export function bindPublishActions(pubHost: () => pubApi.PublishHost) {
  return {
    previewLocalPost: () => pubApi.previewLocalPost(pubHost()),
    resetCompose: () => pubApi.resetCompose(pubHost()),
    clickPublish: () => pubApi.clickPublish(pubHost()),
    runPublish: async (resume: boolean) => {
      await pubApi.runPublish(pubHost(), resume);
    },
  };
}

export function bindMoneyActions(moneyHost: () => money.MoneyHost) {
  return {
    copyCite: async () => {
      await money.copyCite(moneyHost());
    },
    copyLink: async () => {
      await money.copyLink(moneyHost());
    },
    tipAuthor: async () => {
      await money.tipAuthor(moneyHost());
    },
    refreshLikesOnly: async () => {
      await money.refreshLikesOnly(moneyHost());
    },
    exportBackup: async () => {
      await money.exportBackup(moneyHost());
    },
    importBackupFile: async (file: File) => {
      await money.importBackupFile(moneyHost(), file);
    },
    buyFrontPage: async () => {
      await money.buyFrontPage(moneyHost());
    },
    runA1A2Duel: async () => {
      await money.runA1A2Duel(moneyHost());
    },
    likeDoc: async () => {
      await money.likeDoc(moneyHost());
    },
  };
}
