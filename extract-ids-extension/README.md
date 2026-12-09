# Extract IDs (local Chrome extension)

Right-click selected text and extract:

- **depIDs** — `D_` + 10 digits  
- **EMD IDs** — `EMD-` + 4–6 digits  
- **PDB IDs** — extended `pdb_` + 8 alphanumerics, or legacy 4-character PDB IDs  

Matches are copied to the clipboard as a comma-space list. Duplicates are removed (case-insensitive). If nothing matches, nothing is copied and a small notification appears.

## Install (unpacked)

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this folder: `extract-ids-extension`

## Install in Firefox

Use the separate package in `firefox/` (Firefox does not support Chrome’s offscreen clipboard API).

1. Open `about:debugging`
2. Click **This Firefox**
3. Click **Load Temporary Add-on**
4. Select `firefox/manifest.json`

That install lasts until you remove it or restart Firefox. A permanent install on normal Firefox needs Mozilla signing (can be self-distributed / unlisted).

## Notes

- Menus appear only when text is selected.
- Legacy 4-character PDB IDs can produce false positives in free text; review the clipboard if needed.
- After editing Chrome extension files, click **Reload** on `chrome://extensions`.
- The Chrome files at the folder root are unchanged for Chrome; Firefox-only files live under `firefox/`.
