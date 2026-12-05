/** Publish-guide ASCII + body copy — peeled from howToGuide. */

/** Default type-cut for the empty-Open publish guide. */
export const GUIDE_ASCII_MARK = `
                                                 /\\
                                              /------\\
                                          /----      ----\\
                                      /----              ----\\
                                   /---                      ---\\
                               /----                            ----\\
                           /----                                    ----\\
                       /----   --------------------------------------   ----\\
                   /----                                                    ----\\
                /---                                                            ---\\
            /----    .++++++++++++++++.     ++++++++++++++++                       ----\\
        /----          .#@@@@@@@@@@+.         +@@@@@@@@@@+                             ----\\
    /----               .@@@@@@@@@.            @@@@@@@@@         #          .              ----\\
    |                   .@@@@@@@@#             @@@@@@@@.        #@#         .                  |
    |                   #@@@@@@@@.            +@@@@@@@@        #@@@+    .  /|\\                 |
    |                   @@@@@@@@#             #@@@@@@@+       +@@@@@. ...---*---.........      |
    |                  .@@@@@@@@+            .@@@@@@@@       +@@@@@@@      \\./          ..     |
    |                  #@@@@@@@@             +@@@@@@@#      .@@@@@@@@#      |            .     |
    |                  @@@@@@@@#             #@@@@@@@+     .@##@@@@@@@#     |          ...     |
    |                 .@@@@@@@@#+++#####@@@@@@@@@@@@@      @@  @@@@@@@@+             ...       |
    |                 #@@@@@@@@+++++...     +@@@@@@@#     #@.  .@@@@@@@@.         ....         |
    |                 @@@@@@@@#             @@@@@@@@+    #@.    +@@@@@@@@.    .....            |
    |               ..@@@@@@@@.            .@@@@@@@@    +@+      #@@@@@@@@......               |
    |             ...#@@@@@@@@             +@@@@@@@#   +@+        @@@@@@@@#                    |
    |    |      ...  @@@@@@@@+             @@@@@@@@.  .@#      ...#@@@@@@@@+               |   |
    |   -+-   ...   .@@@@@@@@             .@@@@@@@@  .@@....++###+.+@@@@@@@@+             -+-  |
    |    |   ..     #@@@@@@@#             +@@@@@@@#..@@####+.       #@@@@@@@@.             |   |
    |      ...      @@@@@@@@#             @@@@@@@#+.@@+              @@@@@@@@@                 |
    |     ..       +@@@@@@@@#         ...+##++.    #@+               .@@@@@@@@#                |
    |    ...      +@@@@@@@@@@#+........           #@@                 +@@@@@@@@#               |
    |    .  ....+#######++++.....                #@@+                  #@@@@@@@@+              |
    |    ...    ..........                      #@@@+                  +@@@@@@@@@+             |
    |       .....                             +@@@@@@+                +@@@@@@@@@@@#.           |
    |                                      .+#########++.          .++##############++         |
    |  +====================================================================================+  |
    |  | #   # #####  ###  ####  #####  ####      ###  ####   #### #   # ##### #   # #####  |  |
    |  | #   # #     #   # #   #   #   #         #   # #   # #     #   #   #   #   # #      |  |
    |  | ##### ####  ##### ####    #    ###      ##### ####  #     #####   #   #   # ####   |  |
    |  | #   # #     #   # #  #    #       #     #   # #  #  #     #   #   #    # #  #      |  |
    |  | #   # ##### #   # #   #   #   ####      #   # #   #  #### #   # #####   #   #####  |  |
    |  |                                                                                    |  |
    \\  +====================================================================================+  /
    ----\\                                                                                  /----
        ----\\      -------------    .  .  .  .  .  .  .  .  .  .    -------------      /----
            ----\\                                                                  /----
                ---\\                                                            /---
                   ----\\                                                    /----
                       ----\\                                            /----
                           ----\\                                    /----
                               ----\\                            /----
                                   ---\\                      /---
                                      ----\\              /----
                                          ----\\      /----
                                              ---\\/---
`.trim();

export function publishGuideBody(): string {
  return `NO STORY ON THIS PAPER YET — this is a local guide (not on-chain).

HOW TO RUN (no questions)
1) Download Press ZIP: https://github.com/ihelpmaybe/hearts-archive/releases/latest
2) Unzip → START.cmd (Windows) or ./START.sh (Mac/Linux)
3) Browser opens local Press — connect Pulse wallet
• Demo peek only: https://ihelpmaybe.github.io/hearts-archive/ (not a locked install)
• Desk (npm run dev) = DEV sandbox only — not for real wallets

HOW TO PUBLISH
1) Write (phone: bottom tab).
2) Title (max 72) · optional ASCII picture · body text.
3) Optional: summary, tags, Telegram / X, tip wallet.
4) Pick the Open edition day (tomorrow … up to +30 UTC days).
5) Publish (Press + Pulse wallet) — on-chain; gas only on those txs (0 PLS value).

AFTER YOU PUBLISH
• Your story is in the library. It is NOT automatically A1.
• Open the story → Buy A1 with PLS (burns to 0x…feed). Highest bid wins A1–A3; next ranks fill B1–B12, then C…
• Like = burn ≥1 PLS once per wallet (extra PLS ≠ extra likes).
• Tip = send the writer anything (check the tip address).

SYNC
• Hit Sync to pull other people’s …feed ink into this device.
• This guide disappears from the lead when a real bid owns the day.

BETA — text paper on Pulse. Ship something short.
`.trim();
}
