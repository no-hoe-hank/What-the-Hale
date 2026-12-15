const WORKER_URL = "https://github-saver.wut-th3-hale.workers.dev/";
const SAVER_KEY = "f3bb7825a2f4b327890965fcfc69b8e4dd7a864debacc37d";


async function initCloudflareBlog() {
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
      li.textContent = `${item.text}${item.time ? ` (${item.time})` : ""}`;
      historyList.appendChild(li);
    }
  }

  try {
    const res = await fetch(WORKER_URL);
    if (!res.ok) throw new Error(`Failed to load history (${res.status})`);
    renderMessages(await res.json());
  } catch (err) {
    console.error("Could not load Cloudflare message history:", err);
  }

  sendBtn.addEventListener("click", async () => {
    const text = input.value;
    if (!text.trim()) return;

    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";

    try {
      const res = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json",
                 "x-saver-key": SAVER_KEY},
        body: JSON.stringify({ text })
      });

      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      renderMessages(await res.json());
      input.value = "";
    } catch (err) {
        console.error("Could not save Cloudflare message:", err);
        alert(`Save failed: ${err.message}`);
        }
  
    finally {

      sendBtn.disabled = false;
      sendBtn.textContent = "Send";
    }
  });
}

window.initCloudflareBlog = initCloudflareBlog;