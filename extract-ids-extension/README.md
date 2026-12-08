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

## Notes

- Menus appear only when text is selected.
- Legacy 4-character PDB IDs can produce false positives in free text; review the clipboard if needed.
- After editing extension files, click **Reload** on `chrome://extensions`.
