# EventPrint Studio 0.2.0 checks

## Completed

- Run `node tests/layout.cjs` with Node 22+ for 16 layout and paper combinations, hold and approval rules, repeat, incomplete sheets, clean export drawing calls and synthetic three-window detection. Uses a simulated canvas.
- Run `node tests/offline.cjs` for manifest, icon sizes, local cache retrieval, cache cleanup and request scope. Uses a simulated service worker.
- Embedded Chromium smoke test using local files. Imported four generated images, selected four-up, approved, queued and opened the queue. Reopening restored four photos, the layout, approval and one job.
- Checked panel dimensions at 360, 390, 820, 1024 and 1440 pixels in an embedded browser. No horizontal page overflow observed.

## Acceptance list for the deployed site

- [ ] Check the correct URL, v0.2.0 and Offline ready. Install on Edge or Chrome. Repeat on iPad using Safari.
- [ ] Disconnect, close and reopen. Load sample photos and export a JPG offline.
- [ ] Import a real camera JPEG and a folder. Reopen after Saved locally. Verify the original crop and colors.
- [ ] Watch a folder on Windows. Copy a new JPEG in and verify a single thumbnail appears.
- [ ] Use a transparent BoothCraft three-window PNG in 2 × 6. Fill, repeat and check both strips.
- [ ] Hold a photo, attempt to queue it, then approve and queue. Change the crop and check that the earlier snapshot stays unchanged.
- [ ] Print two copies to PDF. Verify orientation, page count and margins. Cancel one job and confirm manual queue completion.
- [ ] Test a physical SELPHY CP1500 sheet and measure the two-strip center cut and wallet cuts.
- [ ] Check actual touch controls in portrait and landscape on your phone and iPad.
