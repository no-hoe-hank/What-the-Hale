// Live chatboard: presents the Cloudflare message stream around the site's existing name/message controls.
//   - anyone can type a name + message; the name is saved inside the message text as  "Name ⟫ message"
//     (your worker only stores text + time, so no worker changes are needed)
//   - messages from the name you are using sit on the right, in orange; everyone else's sit on the left
//   - every new message shows "<name> is typing..." for 10 seconds before the message itself appears
// Load this AFTER 0-cloudflare.js and BEFORE main.js.

function createLiveChat() {
  const REVEAL_DELAY = 10000;       // ms of "is typing..." before a new message appears
  const POLL_MS = 15000;            // how often to check for messages from other people
  const MERGE_MS = 3 * 60 * 1000;   // same person within 3 minutes = one group of bubbles
  const SEP = "⟫";                  // separates the name from the message inside the saved text
  const DISPLAY_TIME_ZONE = "America/New_York";
  const COLORS = ["pfp-blue", "pfp-pink", "pfp-purple", "pfp-green", "pfp-orange", "pfp-red", "pfp-teal", "pfp-yellow"];

  let on = false, els = null, pollId = 0, tickId = 0, abort = null;
  let nameInputHandler = null, messageSentHandler = null;
  let known = 0;          // how many messages from the file we have already seen
  let shown = [];         // messages visible on the board
  let pending = [];       // messages waiting out their 10 seconds: { msg, revealAt }
  let lastReveal = 0, seq = 0, applied = 0, loaded = false;

  // ---- reading and writing the saved text ----
  const cleanName = (n) => String(n || "").replace(new RegExp(SEP, "g"), "").replace(/\s+/g, " ").trim().slice(0, 32);
  function parseDate(value) {
    const raw = String(value || "").trim();
    // The worker stores a UTC clock value without a zone suffix (for example,
    // "12/16/2026, 3:08:38 AM"). Parse that shape as UTC, not browser-local time.
    const utcParts = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
    if (utcParts) {
      const [, month, day, year, hourPart, minute, second = "0", meridiem] = utcParts;
      let hour = Number(hourPart);
      if (meridiem) hour = (hour % 12) + (meridiem.toUpperCase() === "PM" ? 12 : 0);
      const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), hour, Number(minute), Number(second)));
      if (date.getUTCFullYear() === Number(year) && date.getUTCMonth() === Number(month) - 1 && date.getUTCDate() === Number(day)) return date;
      return null;
    }
    const date = raw ? new Date(raw) : null;
    return date && !isNaN(date) ? date : null;
  }
  function parse(item) {
    const raw = String(item.text ?? "");
    const i = raw.indexOf(SEP);
    const name = i > 0 ? cleanName(raw.slice(0, i)) || "Guest" : "Anonymous";      // older messages have no name
    const text = (i > 0 ? raw.slice(i + 1) : raw).trim();
    return { name, text, rawTime: item.time || "", date: parseDate(item.time) };
  }
  const colorFor = (name) => {
    let h = 0;
    for (const ch of name.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return COLORS[h % COLORS.length];
  };
  const myName = () => cleanName(els.name.value).toLowerCase();
  const easternDayKey = (date) => new Intl.DateTimeFormat("en-US", {
    timeZone: DISPLAY_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date);
  const fmtTime = (m) => (m.date ? m.date.toLocaleTimeString("en-US", {
    timeZone: DISPLAY_TIME_ZONE, hour: "numeric", minute: "2-digit", timeZoneName: "short",
  }) : m.rawTime);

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
    img.src = PFP_IMG; img.alt = "";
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
      if (m.date && (!prev || !prev.date || easternDayKey(prev.date) !== easternDayKey(m.date))) {
        nodes.push(h("div", "cb-date", m.date.toLocaleDateString("en-US", {
          timeZone: DISPLAY_TIME_ZONE, weekday: "short", month: "short", day: "numeric",
        }).toUpperCase()));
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
  // ---- start / stop (called from showTab) ----
  function start() {
    stop();
    const root = document.getElementById("liveChat");
    if (!root) return;
    els = {
      feed: root.querySelector("#cbFeed"), users: root.querySelector("#cbUsers"), usersTitle: root.querySelector("#cbUsersTitle"),
      name: root.querySelector("#blogName"), text: root.querySelector("#messageInput"),
      status: root.querySelector("#cbStatus"), dot: root.querySelector("#cbDot"),
      count: root.querySelector("#cbCount"),
    };
    if (Object.values(els).some((element) => !element)) { els = null; return; }
    on = true; known = 0; shown = []; pending = []; lastReveal = 0; loaded = false;
    console.info("[liveChat] started");
    nameInputHandler = () => render(false);
    messageSentHandler = () => { if (on) load(false); };
    els.name.addEventListener("input", nameInputHandler);       // re-sort "mine" vs "theirs" as the name changes
    window.addEventListener("chatboard:message-sent", messageSentHandler);
    load(true);
    pollId = setInterval(() => { if (!document.hidden) load(false); }, POLL_MS);
    tickId = setInterval(tick, 250);
  }
  function stop() {
    on = false;
    clearInterval(pollId); clearInterval(tickId);
    abort?.abort();
    if (els && nameInputHandler) els.name.removeEventListener("input", nameInputHandler);
    if (messageSentHandler) window.removeEventListener("chatboard:message-sent", messageSentHandler);
    nameInputHandler = null; messageSentHandler = null;
    els = null;
  }
  return { start, stop };
}

window.liveChat = createLiveChat();