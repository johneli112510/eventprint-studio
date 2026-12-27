# EventPrint Studio 0.2.0

A local-first photo printing web app for event operators. The desktop workspace keeps the photo tray, preview and controls side by side. Smaller screens use three tabs. Select **Try sample photos** for a first run.

## Quick local preview

Extract the archive and open **public/index.html** in Chrome or Edge. Keep the public folder together. Local files support editing but have no service worker or PWA installation. For installation use the HTTPS deployment below.

## GitHub and Cloudflare Pages

1. Create a GitHub repository named `eventprint-studio`. On Windows, extract the ZIP. Upload its contents with **Add file → Upload files** and commit to `main`. Check that `public/index.html`, `tests/`, and this README appear at the repository root. Keep guest photos out of the repository.
2. In the Cloudflare dashboard open **Workers & Pages → Create application → Continue to Pages → Import an existing Git repository**. Connect GitHub and choose the repository.
3. Use these project settings and select **Save and Deploy**.

| Setting | Value |
| --- | --- |
| Project name | eventprint-studio |
| Production branch | main |
| Framework | None |
| Root directory | Leave blank |
| Build command | exit 0 |
| Build output directory | public |

4. Visit the generated Pages address. Check the version and try the sample photos. No API keys, D1 database, R2 bucket or Worker are required.
5. To use the proposed address, open **Custom domains** in the Pages project and add `eventprint.eligioardales.app`. Follow DNS verification. Check for an existing site on that hostname before making changes.
6. Install from your final HTTPS address. On Windows, use **Install app** or the browser's install command. On iPad or iPhone, use Safari's **Share → Add to Home Screen**. Open the installed app while online, wait for **Offline ready**, close it, disconnect and relaunch. Test before the event.

[Cloudflare Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Static HTML guide](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/)

## Storage and updates

The hosted app is publicly accessible unless you restrict the site separately. Photos, adjustments and frozen queue snapshots are kept locally in IndexedDB. No photo upload endpoint is included. Only one active event session is supported. Use one window at a time. A different device, browser profile, local file, installed app or hostname can have separate storage. Files from v0.1.0 do not automatically move to the hosted site. Keep the originals and export completed sheets before switching. Clearing browser data can remove this session. Watch folder requires browser permission and has to be restarted after reopening.

Print uses the browser dialog and the installed printer driver. There is no direct spooler access or automatic completion tracking. See USAGE.txt for layout and print tips.

For subsequent releases, change the version string in both public/sw.js and public/index.html. Commit, deploy and open online. Close every app window after the new worker downloads and relaunch. Verify the version before going offline.
