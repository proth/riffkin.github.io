"use strict";

function feedAddress(value) {
  if (!/^https?:\/\/[^/?#]/i.test(value) || /[\s\\]|%(?![\da-f]{2})/i.test(value)) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password || url.port === "0") return null;
    return url.href;
  } catch {
    return null;
  }
}

function podcastLink(feed) {
  return "https://riffkin.app/open/?feed=" + encodeURIComponent(feed);
}

const statusMessage = document.querySelector('[role="status"]');
const buttons = document.querySelectorAll("[data-copy]");
const details = document.querySelector("details");
const input = document.getElementById("feed");

if (input) {
  const hint = document.getElementById("hint");
  const help = hint.textContent;
  const link = document.getElementById("link");
  const html = document.getElementById("html");
  const badge = '<img src="https://riffkin.app/assets/listen-on-riffkin.svg" width="172" height="56" alt="Listen on Riffkin">';

  function update() {
    const value = input.value.trim();
    const feed = feedAddress(value);
    const invalid = value !== "" && !feed;
    input.setAttribute("aria-invalid", String(invalid));
    const message = invalid ? "Enter a full http:// or https:// feed address without a username or password." : help;
    if (hint.textContent !== message) hint.textContent = message;
    link.value = feed ? podcastLink(feed) : "";
    html.value = feed ? '<a href="' + link.value + '">' + badge + '</a>' : "";
    details.hidden = !feed;
    for (const button of buttons) button.disabled = !feed;
    statusMessage.textContent = "";
  }

  input.addEventListener("input", update);
  update();
} else {
  const params = new URLSearchParams(location.search);
  const feed = params.size === 1 && !location.hash && feedAddress(params.get("feed"));
  if (feed) {
    document.getElementById("address").value = feed;
    document.getElementById("podcast").hidden = false;
    document.querySelector('meta[name="apple-itunes-app"]').content += ", app-argument=" + podcastLink(feed);
  } else {
    document.getElementById("invalid").hidden = false;
  }
}

for (const button of buttons) {
  button.addEventListener("click", async () => {
    const field = document.getElementById(button.dataset.copy);
    const value = field.value;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      if (field.value === value) statusMessage.textContent = field.labels[0].textContent + " copied.";
    } catch {
      if (field.value !== value) return;
      if (details) details.open = true;
      field.focus();
      field.select();
      statusMessage.textContent = "Copy the selected text using your browser’s copy command.";
    }
  });
}
