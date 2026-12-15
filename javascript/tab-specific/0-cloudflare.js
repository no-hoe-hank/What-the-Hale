const WORKER_URL = "https://github-saver.wut-th3-hale.workers.dev/";

async function initCloudflareBlog() {
  const nameInput = document.getElementById("blogName");
  const input = document.getElementById("messageInput");
  const sendBtn = document.getElementById("sendBtn");
  const historyList = document.getElementById("historyList");
  if (!input || !sendBtn) return;
  if (input.dataset.cloudflareBound === "true") return;
  input.dataset.cloudflareBound = "true";
  function renderMessages(messages) {
    if (!historyList) return;
    historyList.replaceChildren();
    for (const item of messages) {
      const li = document.createElement("li");
      const raw = String(item.text ?? "");
      const separator = raw.indexOf(" ⟫ ");
      const displayText = separator >= 0
        ? `${raw.slice(0, separator)}: ${raw.slice(separator + 3)}`
        : raw;
      li.textContent = `${displayText}${item.time ? ` (${item.time})` : ""}`;
      historyList.appendChild(li);
    }
  }
  let hasPosted = false;
  sendBtn.addEventListener("click", async () => {
    const name = (nameInput?.value ?? "").replace(/\s+/g, " ").replace(/⟫/g, "").trim().slice(0, 32);
    const text = input.value.replace(/\s+/g, " ").trim().slice(0, 300);
    if (!name || !text) {
      alert("Please enter both your name and a message.");
      return;
    }
    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";
    try {
      const res = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json",
                 "x-saver-key": "f3bb7825a2f4b327890965fcfc69b8e4dd7a864debacc37d" },
        body: JSON.stringify({ text: `${name} ⟫ ${text}` })
      });

      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      hasPosted = true;
      renderMessages(await res.json());
      input.value = "";
      window.dispatchEvent(new CustomEvent("chatboard:message-sent"));
    } catch (err) {
        console.error("Could not save Cloudflare message:", err);
        alert(`Save failed: ${err.message}`);
        }
  
    finally {
      sendBtn.disabled = false;
      sendBtn.textContent = "Send";
    }
  });
  try {
    const res = await fetch(WORKER_URL);
    if (!res.ok) throw new Error(`Failed to load history (${res.status})`);
    const messages = await res.json();
    if (!hasPosted) renderMessages(messages);
  } catch (err) {
    console.error("Could not load Cloudflare message history:", err);
  }
}
window.initCloudflareBlog = initCloudflareBlog;
