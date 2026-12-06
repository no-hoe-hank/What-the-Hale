// Maddy Blast leaderboard (top 5 on the card, top 100 in the expanded view) plus the top-10 chart.
function createStatsController() {
  const TOP_N = 5;
  const MAX_ROWS = 100;
  const CHART_N = 10;
  const GAME_DB = `${DB_URL}/games/maddy_blast_classic`;
  let intervalId = null;
  let activeController = null;
  let rows = [];
  let modal = null;
  let chart = null;
  let chartSig = "";

  // Same name cleanup Maddy Blast uses, so payer names match
  const key = (n) => n.toLowerCase().replace(/[.$#\[\]\/\u0000-\u001f]/g, "_").slice(0, 12);
  const payerKeys = new Set(C.PAYERS.map(key));
  const money = (n) => (payerKeys.has(key(n)) ? "💰 " : "");
  const enc = (field) => encodeURIComponent(JSON.stringify(field));   // "rank" -> %22rank%22

  // Which arrow to show: up.png, same.png or down.png
  function rankIcon(change) {
    let n = Number(change);
    if (typeof change === "string" && Number.isNaN(n)) n = { up: -1, down: 1 }[change.toLowerCase()] || 0;
    n = n || 0;
    if (C.RANK_CHANGE_FLIP) n = -n;
    return n > 0 ? "down" : n < 0 ? "up" : "same";
  }

  const ICON_ALT = { up: "moved up", same: "no change", down: "moved down" };

  function span(cls, text) {
    const s = document.createElement("span");
    s.className = cls;
    s.textContent = text;
    return s;
  }

  function columnsRow() {
    const row = document.createElement("div");
    row.className = "lb-row lb-cols";
    row.append(span("", "#"), span("", ""), span("lb-name", "Name"), span("lb-balls", "Balls"), span("lb-score", "Score"), span("", ""));
    return row;
  }

  // rank | arrow | name | balls | high score | arrow
  function rowEl(r, i) {
    const kind = rankIcon(r[C.RANK_CHANGE_FIELD]);
    const icon = (alt) => {
      const img = document.createElement("img");
      img.className = "lb-icon";
      img.src = C.RANK_ICONS[kind];
      img.alt = alt;
      return img;
    };
    const row = document.createElement("div");
    row.className = "lb-row";
    row.append(
      span("lb-rank", r[C.RANK_FIELD] ?? i + 1),
      icon(ICON_ALT[kind]),
      span("lb-name", r.n),
      span("lb-balls", r.b ?? 1),
      span("lb-score", money(r.n) + (r.h ?? 0)),
      icon(""),
    );
    return row;
  }

  function message(text) {
    const d = document.createElement("div");
    d.className = "lb-empty";
    d.textContent = text;
    return d;
  }

  function renderCard(msg) {
    const lb = document.getElementById("lb");
    if (!lb) return;
    if (msg || !rows.length) return lb.replaceChildren(message(msg || "No scores yet"));
    lb.replaceChildren(columnsRow(), ...rows.slice(0, TOP_N).map(rowEl));
  }

  function renderModal(msg) {
    if (!modal) return;
    const grid = modal.querySelector(".lb-grid");
    if (msg || !rows.length) return grid.replaceChildren(message(msg || "No scores yet"));
    grid.replaceChildren(columnsRow(), ...rows.map(rowEl));
  }

  function onKey(e) {
    if (e.key === "Escape") closeModal();
  }

  // The dialog lives on <body> (not inside the panel) so it can cover the whole page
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
        <div class="lb-scroll"><div class="lb-grid"></div></div>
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

  // Best rank first. Players without a rank yet go to the bottom, ordered by score.
  const rankOf = (r) => (r[C.RANK_FIELD] == null || Number.isNaN(Number(r[C.RANK_FIELD])) ? Infinity : Number(r[C.RANK_FIELD]));
  const byRank = (a, b) => (rankOf(a) - rankOf(b)) || ((b.h || 0) - (a.h || 0));

  async function fetchScores(signal) {
    // Needs ".indexOn": ["rank"] in your database rules; if that's missing, fall back to the score query.
    let res = await fetch(
      `${GAME_DB}/scores.json?orderBy=${enc(C.RANK_FIELD)}&startAt=1&limitToFirst=${MAX_ROWS}`,
      { signal },
    );
    if (!res.ok) {
      res = await fetch(`${GAME_DB}/scores.json?orderBy=%22h%22&limitToLast=${MAX_ROWS}`, { signal });
    }
    if (!res.ok) throw new Error("Request failed");
    const data = (await res.json()) || {};
    return Object.entries(data)
      .filter(([, r]) => r && typeof r.n === "string")
      .map(([k, r]) => ({ ...r, key: k }))
      .sort(byRank)
      .slice(0, MAX_ROWS);
  }

  // One tiny request per top-10 player: /history/<player> = { <minute>: <high score>, ... }
  async function fetchHistory(playerKey, signal) {
    try {
      const res = await fetch(`${GAME_DB}/history/${encodeURIComponent(playerKey)}.json`, { signal });
      if (!res.ok) return [];
      const data = (await res.json()) || {};
      return Object.entries(data)
        .map(([minute, score]) => [Number(minute) * 60000, Number(score)])
        .filter(([t, s]) => Number.isFinite(t) && Number.isFinite(s))
        .sort((a, b) => a[0] - b[0]);
    } catch (err) {
      if (err?.name === "AbortError") throw err;
      return [];
    }
  }

  // Only re-download history when the top 10 (or one of their scores) has actually changed
  async function updateChart(signal) {
    if (!chart) return;
    const top = rows.slice(0, CHART_N);
    const sig = top.map((r) => `${r.key}:${r.h}`).join("|");
    if (sig === chartSig) return;
    const histories = await Promise.all(top.map((r) => fetchHistory(r.key, signal)));
    chartSig = sig;
    chart?.setData(top.map((r, i) => ({ key: r.key, name: r.n, score: r.h || 0, history: histories[i] })));
  }

  async function loadLeaderboard() {
    if (!document.getElementById("lb")) return;

    if (activeController) activeController.abort();
    const controller = new AbortController();
    activeController = controller;

    try {
      rows = await fetchScores(controller.signal);
      renderCard();
      renderModal();
      await updateChart(controller.signal);
    } catch (err) {
      if (err?.name === "AbortError") return;
      if (!rows.length) {
        renderCard("Could not load leaderboard");
        renderModal("Could not load leaderboard");
      }
    }
  }

  function mount() {
    unmount();
    document.getElementById("lb-expand")?.addEventListener("click", openModal);
    const canvas = document.getElementById("score-chart");
    chart = canvas ? createScoreChart(canvas) : null;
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
    chart?.destroy();
    chart = null;
    chartSig = "";
    closeModal();
  }

  return { mount, unmount };
}