chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "copy-to-clipboard") return;

  try {
    copyWithExecCommand(message.text);
    sendResponse({ ok: true });
  } catch (err) {
    sendResponse({ ok: false, error: String(err) });
  }

  return false;
});

function copyWithExecCommand(text) {
  const el = document.createElement("textarea");
  el.value = text;
  el.setAttribute("readonly", "");
  el.style.position = "fixed";
  el.style.left = "-9999px";
  document.body.appendChild(el);
  el.focus();
  el.select();
  el.setSelectionRange(0, el.value.length);

  const ok = document.execCommand("copy");
  el.remove();

  if (!ok) {
    throw new Error("document.execCommand('copy') returned false");
  }
}
