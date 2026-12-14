// Replace with your full Cloudflare Worker URL (e.g., https://workers.dev)
const WORKER_URL = "https://github-saver.wut-th3-hale.workers.dev/";

const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const historyList = document.getElementById("historyList");

// Render the list of messages on the screen
function renderMessages(messages) {
  historyList.innerHTML = "";
  messages.forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.text} (${item.time})`;
    historyList.appendChild(li);
  });
}

// Load history when the page opens
async function loadHistory() {
  try {
    const res = await fetch(WORKER_URL);
    if (!res.ok) throw new Error("Failed to load history");
    const messages = await res.json();
    renderMessages(messages);
  } catch (err) {
    console.error(err);
  }
}

// Send new text when the button is clicked
sendBtn.addEventListener("click", async () => {
  const text = input.value;
  if (!text.trim()) return;

  sendBtn.disabled = true;
  sendBtn.textContent = "Sending...";

  try {
    const res = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    if (res.ok) {
      const updatedMessages = await res.json();
      renderMessages(updatedMessages); // Instantly paste updated history to screen
      input.value = "";
    } else {
      alert("Error saving message.");
    }
  } catch (err) {
    console.error(err);
    alert("Network error while sending message.");
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "Send";
  }
});

// Initial load
loadHistory();
