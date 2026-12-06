// Maddy Blast leaderboard controller. Depends on config.js and is managed by main.js.
function createStatsController() {
  const TOP_N = 5;
  const MAX_ROWS = 100;
  let intervalId = null;
  let activeController = null;
  let rows = [];
  let modal = null;

  const key = (n) => n.toLowerCase().replace(/[.$#\[\]\/\u0000-\u001f]/g, "_").slice(0, 12);
  const payerKeys = new Set(C.PAYERS.map(key));
  const money = (n) => (payerKeys.has(key(n)) ? "💰 " : "");

  function cardMessage(text) {
    const lb = document.getElementById("lb");
    if (!lb) return;
    const li = document.createElement("li");
    li.className = "none";
    li.textContent = text;
    lb.replaceChildren(li);
  }

  function renderCard() {
    const lb = document.getElementById("lb");
    if (!lb) return;
    if (!rows.length) return cardMessage("No scores yet");
    lb.replaceChildren(
      ...rows.slice(0, TOP_N).map((r) => {
        const li = document.createElement("li");
        const name = document.createElement("span");
        const hits = document.createElement("b");
        name.textContent = r.n;
        hits.textContent = money(r.n) + (r.h ?? 0);
        li.append(name, hits);
        return li;
      }),
    );
  }

  function renderModal(message) {
    if (!modal) return;
    const tbody = modal.querySelector("tbody");
    if (message || !rows.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.textContent = message || "No scores yet";
      tr.append(td);
      tbody.replaceChildren(tr);
      return;
    }
    tbody.replaceChildren(
      ...rows.map((r, i) => {
        const tr = document.createElement("tr");
        [i + 1, r.n, money(r.n) + (r.h ?? 0), r.b ?? 1, r.t ?? 0].forEach((value) => {
          const td = document.createElement("td");
          td.textContent = value;
          tr.append(td);
        });
        return tr;
      }),
    );
  }

  function onKey(e) {
    if (e.key === "Escape") closeModal();
  }

  function openModal() {
    if (modal) return;
    modal = document.createElement("div");
    modal.className = "lb-overlay";
    modal.innerHTML = `
      <div class="lb-dialog" role="dialog" aria-modal="true" aria-labelledby="lb-title">
        <div class="lb-head">
          <h3 id="lb-title">Maddy Blast: Top ${MAX_ROWS}</h3>
          <button class="lb-close" type="button" aria-label="Close">✕</button>
        </div>
        <div class="lb-scroll">
          <table class="lb-table">
            <thead><tr><th>#</th><th>Name</th><th>Hits</th><th>Balls</th><th>Turns</th></tr></thead>
            <tbody></tbody>
          </table>
        </div>
      </div>`;
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
    modal.querySelector(".lb-close").addEventListener("click", closeModal);
    document.addEventListener("keydown", onKey);
    document.body.appendChild(modal);
    renderModal();
    modal.querySelector(".lb-close").focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.remove();
    modal = null;
    document.removeEventListener("keydown", onKey);
    document.getElementById("lb-expand")?.focus();
  }

  async function loadLeaderboard() {
    if (!document.getElementById("lb")) return;

    if (activeController) activeController.abort();
    const controller = new AbortController();
    activeController = controller;

    try {
      const res = await fetch(
        `${DB_URL}/games/maddy_blast_classic/scores.json?orderBy=%22h%22&limitToLast=${MAX_ROWS}`,
        { signal: controller.signal },
      );
      if (!res.ok) throw new Error("Request failed");

      const data = (await res.json()) || {};
      rows = Object.values(data)
        .filter((r) => r && typeof r.n === "string")
        .sort((a, b) => (b.h || 0) - (a.h || 0) || (b.t || 0) - (a.t || 0))
        .slice(0, MAX_ROWS);

      renderCard();
      renderModal();
    } catch (err) {
      if (err?.name === "AbortError") return;
      if (!rows.length) {
        cardMessage("Could not load leaderboard");
        renderModal("Could not load leaderboard");
      }
    }
  }

  function mount() {
    unmount();
    document.getElementById("lb-expand")?.addEventListener("click", openModal);
    loadLeaderboard();
    intervalId = setInterval(() => {
      if (!document.hidden) loadLeaderboard();
    }, 30000);
  }

  function unmount() {
    clearInterval(intervalId);
    intervalId = null;
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
    closeModal();
  }

  return { mount, unmount };
}
