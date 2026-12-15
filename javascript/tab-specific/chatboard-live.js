// Live chatboard: shows the messages saved by your Cloudflare worker (messages.json) and posts new ones.
//   - anyone can type a name + message; the name is saved inside the message text as  "Name ⟫ message"
//     (your worker only stores text + time, so no worker changes are needed)
//   - messages from the name you are using sit on the right, in orange; everyone else's sit on the left
//   - every new message shows "<name> is typing..." for 10 seconds before the message itself appears
// Load this AFTER 0-cloudflare.js (it uses WORKER_URL and SAVER_KEY) and BEFORE main.js.

function createLiveChat() {
  const REVEAL_DELAY = 10000;       // ms of "is typing..." before a new message appears
  const POLL_MS = 15000;            // how often to check for messages from other people
  const MERGE_MS = 3 * 60 * 1000;   // same person within 3 minutes = one group of bubbles
  const SEP = "⟫";                  // separates the name from the message inside the saved text
  const COLORS = ["pfp-blue", "pfp-pink", "pfp-purple", "pfp-green", "pfp-orange", "pfp-red", "pfp-teal", "pfp-yellow"];

  let on = false, els = null, pollId = 0, tickId = 0, abort = null;
  let known = 0;          // how many messages from the file we have already seen
  let shown = [];         // messages visible on the board
  let pending = [];       // messages waiting out their 10 seconds: { msg, revealAt }
  let lastReveal = 0, seq = 0, applied = 0, loaded = false;

  // ---- reading and writing the saved text ----
  const cleanName = (n) => String(n || "").replace(new RegExp(SEP, "g"), "").replace(/\s+/g, " ").trim().slice(0, 16);
  function parse(item) {
    const raw = String(item.text ?? "");
    const i = raw.indexOf(SEP);
    const name = i > 0 ? cleanName(raw.slice(0, i)) || "Guest" : "Anonymous";      // older messages have no name
    const text = (i > 0 ? raw.slice(i + 1) : raw).trim();
    const d = item.time ? new Date(item.time) : null;
    return { name, text, rawTime: item.time || "", date: d && !isNaN(d) ? d : null };
  }
  const colorFor = (name) => {
    let h = 0;
    for (const ch of name.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return COLORS[h % COLORS.length];
  };
  const myName = () => cleanName(els.name.value).toLowerCase();
  const fmtTime = (m) => (m.date ? m.date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : m.rawTime);

  // ---- building the board ----
  function h(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pfp() {
    const s = h("span", "chat-pfp");
    const img = document.createElement("img");
    img.src = "images/icon1.png"; img.alt = "";
    s.append(img);
    return s;
  }
  function messageBlock(m, mine) {
    const wrap = h("div", `chat-msg ${colorFor(m.name)}${mine ? " is-me" : ""}`);
    const main = h("div", "chat-main");
    const meta = h("div", "chat-meta");
    const name = h("b", "chat-name", m.name), time = h("time", "chat-time", fmtTime(m));
    meta.append(...(mine ? [time, name] : [name, time]));
    main.append(meta, h("p", "chat-bubble", m.text));
    wrap.append(pfp(), main);
    return wrap;
  }
  function typingEl(name) {
    const t = h("div", `cb-typing ${colorFor(name)}`);
    t.append(`${name} is typing `, document.createElement("i"), document.createElement("i"), document.createElement("i"));
    return t;
  }

  function render(forceScroll) {
    const feed = els.feed;
    const nearBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 90;
    const me = myName();
    const nodes = [];
    let prev = null, prevBlock = null;

    for (const m of shown.slice(-150)) {
      const mine = m.name.toLowerCase() === me;
      if (m.date && (!prev || !prev.date || prev.date.toDateString() !== m.date.toDateString())) {
        nodes.push(h("div", "cb-date", m.date.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" }).toUpperCase()));
        prev = null;
      }
      const sameGroup = prev && prev.name === m.name && prev.date && m.date && m.date - prev.date < MERGE_MS;
      if (sameGroup && prevBlock) {
        prevBlock.querySelector(".chat-main").append(h("p", "chat-bubble", m.text));      // another bubble from the same person
      } else {
        prevBlock = messageBlock(m, mine);
        nodes.push(prevBlock);
      }
      prev = m;
    }
    if (!shown.length && !pending.length) nodes.push(h("div", "cb-system", "No messages yet. Say something!"));
    for (const name of [...new Set(pending.map((p) => p.msg.name))]) nodes.push(typingEl(name));

    feed.replaceChildren(...nodes);
    if (forceScroll || nearBottom) feed.scrollTop = feed.scrollHeight;
    renderUsers();
    els.count.textContent = `${shown.length} message${shown.length === 1 ? "" : "s"}`;
  }

  function renderUsers() {
    const last = new Map();                                    // name -> their most recent message
    for (const m of shown) { last.delete(m.name); last.set(m.name, m); }
    const people = [...last.values()].reverse().slice(0, 12);
    els.usersTitle.textContent = `IN CHAT - ${last.size}`;
    els.users.replaceChildren(...people.map((m) => {
      const row = h("div", `cb-user ${colorFor(m.name)}`);
      const recent = m.date && Date.now() - m.date < 10 * 60 * 1000;
      row.append(pfp(), h("span", "cb-user-name", m.name), h("span", `cb-dot ${recent ? "online" : "away"}`));
      return row;
    }));
  }

  // ---- new messages arrive here: a typing line first, the message 10 seconds later ----
  function ingest(list, instant) {
    const msgs = list.map(parse);
    if (instant || msgs.length < known) {              // first load, or the file was cleared/edited: just show everything
      shown = msgs; pending = []; known = msgs.length;
      render(true);
      return;
    }
    const now = Date.now();
    for (const msg of msgs.slice(known)) {
      lastReveal = Math.max(now + REVEAL_DELAY, lastReveal + 1200);      // several at once come out one after another
      pending.push({ msg, revealAt: lastReveal });
    }
    known = msgs.length;
    render(true);
  }
  function tick() {
    const now = Date.now();
    if (!pending.length || pending[0].revealAt > now) return;
    while (pending.length && pending[0].revealAt <= now) shown.push(pending.shift().msg);
    render(true);
  }

  // ---- talking to the worker ----
  function setStatus(ok, message) {
    if (!els) return;
    els.status.textContent = message || (ok ? "Connected" : "Offline, retrying...");
    els.dot.className = `cb-dot ${ok ? "online" : "away"}`;
  }
  async function load(first) {
    const mine = ++seq;
    abort?.abort();
    abort = new AbortController();
    try {
      const res = await fetch(WORKER_URL, { signal: abort.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const list = await res.json();
      if (!Array.isArray(list)) throw new Error("the worker didn't return a list of messages");
      if (!on || mine < applied) return;
      applied = mine;
      ingest(list, first || !loaded);      // the first successful load shows everything at once, with no typing effect
      loaded = true;
      setStatus(true);
    } catch (err) {
      if (err?.name === "AbortError") return;
      console.error("[liveChat] couldn't load messages:", err);
      setStatus(false, `Couldn't load messages (${err.message})`);
      if (!loaded && els) els.feed.replaceChildren(h("div", "cb-system", "Couldn't load messages. Try again in a moment."));
    }
  }
  async function send(e) {
    e.preventDefault();
    const name = cleanName(els.name.value) || "Guest";
    const text = els.text.value.replace(/\s+/g, " ").trim().slice(0, 300);
    if (!text) return;
    try { localStorage.setItem("chat_name", name); } catch {}
    els.send.disabled = true;
    setStatus(true, "Sending...");
    const mine = ++seq;
    try {
      const res = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-saver-key": SAVER_KEY },
        body: JSON.stringify({ text: `${name} ${SEP} ${text}` }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const list = await res.json();
      if (!Array.isArray(list)) throw new Error("the worker didn't return a list of messages");
      els.text.value = "";
      if (on && mine >= applied) { applied = mine; ingest(list, false); }
      setStatus(true, "Sent! It will appear after the typing delay.");
      setTimeout(() => { if (on) setStatus(true); }, 4000);
    } catch (err) {
      console.error("[liveChat] couldn't send:", err);
      setStatus(false, `Couldn't send (${err.message}). Try again.`);
    } finally {
      if (els) { els.send.disabled = false; els.text.focus(); }
    }
  }

  // ---- start / stop (called from showTab) ----
  function start() {
    stop();
    const root = document.getElementById("liveChat");
    if (!root) return;
    els = {
      feed: root.querySelector("#cbFeed"), users: root.querySelector("#cbUsers"), usersTitle: root.querySelector("#cbUsersTitle"),
      form: root.querySelector("#cbForm"), name: root.querySelector("#cbName"), text: root.querySelector("#cbText"),
      send: root.querySelector("#cbSend"), status: root.querySelector("#cbStatus"), dot: root.querySelector("#cbDot"),
      count: root.querySelector("#cbCount"),
    };
    on = true; known = 0; shown = []; pending = []; lastReveal = 0; loaded = false;
    console.info("[liveChat] started");
    try { els.name.value = localStorage.getItem("chat_name") || ""; } catch {}
    els.name.addEventListener("input", () => render(false));       // re-sort "mine" vs "theirs" as the name changes
    els.form.addEventListener("submit", send);
    load(true);
    pollId = setInterval(() => { if (!document.hidden) load(false); }, POLL_MS);
    tickId = setInterval(tick, 250);
  }
  function stop() {
    on = false;
    clearInterval(pollId); clearInterval(tickId);
    abort?.abort();
    els = null;
  }
  return { start, stop };
}

window.liveChat = createLiveChat();