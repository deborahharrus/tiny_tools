const MENU_ITEMS = {
  extract_depids: {
    title: "depIDs",
    // D_ followed by exactly 10 digits
    regex: /D_\d{10}/g,
    label: "depIDs",
  },
  extract_emd_ids: {
    title: "EMD IDs",
    // EMD- followed by 4–6 digits (case-insensitive)
    regex: /EMD-\d{4,6}/gi,
    label: "EMD IDs",
  },
  extract_pdb_ids: {
    title: "PDB IDs",
    // Extended pdb_XXXXXXXX or legacy 4-character PDB ID
    regex: /\b(?:pdb_[a-z0-9]{8}|[1-9][0-9A-Za-z]{3})\b/gi,
    label: "PDB IDs",
  },
};

chrome.runtime.onInstalled.addListener(async () => {
  await chrome.contextMenus.removeAll();
  for (const [id, item] of Object.entries(MENU_ITEMS)) {
    chrome.contextMenus.create({
      id,
      title: item.title,
      contexts: ["selection"],
    });
  }
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const item = MENU_ITEMS[info.menuItemId];
  if (!item) return;

  const selected = info.selectionText || "";
  const matches = uniquePreserveOrder(selected.match(item.regex) || []);

  if (matches.length === 0) {
    await notify(`No ${item.label} found in the selection.`);
    return;
  }

  const text = matches.join(", ");
  try {
    await copyToClipboard(text, tab?.id);
    await notify(`Copied ${matches.length} ${item.label} to clipboard.`);
  } catch (err) {
    console.error("Clipboard write failed:", err);
    await notify(`Found ${item.label}, but clipboard copy failed.`);
  }
});

function uniquePreserveOrder(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

async function copyToClipboard(text, tabId) {
  // Firefox MV3 backgrounds are event pages with a DOM, so clipboard can be
  // written here. There is no offscreen API.
  try {
    await copyInBackgroundDocument(text);
    return;
  } catch (err) {
    console.warn("Background clipboard write failed, trying page injection:", err);
  }

  if (tabId == null) {
    throw new Error("No tab available for clipboard fallback");
  }

  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId },
    func: (value) => {
      const el = document.createElement("textarea");
      el.value = value;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.focus();
      el.select();
      el.setSelectionRange(0, el.value.length);
      const ok = document.execCommand("copy");
      el.remove();
      if (!ok) throw new Error("execCommand copy failed");
      return true;
    },
    args: [text],
  });

  if (!result) {
    throw new Error("Page clipboard fallback failed");
  }
}

async function copyInBackgroundDocument(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (err) {
      console.warn("navigator.clipboard.writeText failed, trying execCommand:", err);
    }
  }
  copyWithExecCommand(text);
}

function copyWithExecCommand(text) {
  const root = document.body || document.documentElement;
  if (!root) {
    throw new Error("No document available for clipboard write");
  }

  const el = document.createElement("textarea");
  el.value = text;
  el.setAttribute("readonly", "");
  el.style.position = "fixed";
  el.style.left = "-9999px";
  root.appendChild(el);
  el.focus();
  el.select();
  el.setSelectionRange(0, el.value.length);

  const ok = document.execCommand("copy");
  el.remove();

  if (!ok) {
    throw new Error("document.execCommand('copy') returned false");
  }
}

async function notify(message) {
  await chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: "Extract IDs",
    message,
  });
}
