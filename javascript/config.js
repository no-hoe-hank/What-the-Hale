// Shared site settings and assets. Loaded first by index.html.
const SITE_CONFIG = {
  MADDY_BLAST_URL: "https://no-hoe-hank.github.io/maddy-blast/",
  MADDY_CLICKER_URL: null,
  VENMO_URL: "https://venmo.com/u/maddydulin1124",
  BLOG_URL: "https://YOURBLOG.blogspot.com",
  PICTURES_URL: "https://drive.google.com/drive/folders/1XS8tkUNZwayAvgnSYQZqInGR9Vt_6DR7?usp=drive_link",
  SUGGESTIONS_FORM_URL: null,
  YOUTUBE_EMBED_IDS: ["2-F2f5bQi70", "8ivM8oDKkCs"],

  PAYERS: ["hannah"],

  // Leaderboard: field names in /games/maddy_blast_classic/scores/<player> (n = name, b = balls, h = high score)
  RANK_FIELD: "rank",
  RANK_CHANGE_FIELD: "rankChange",
  // Rank number went up (e.g. 3rd -> 5th) shows down.png, rank number went down shows up.png.
  // If the arrows come out backwards, switch this to true.
  RANK_CHANGE_FLIP: true,
  RANK_ICONS: { up: "images/up.png", same: "images/same.png", down: "images/down.png" }
};

const C = SITE_CONFIG;
const FISH_IMG = "images/fish.jpg";
const MBLAST_IMG = "images/blast-logo.png";
const DONATE_IMG = "images/donate.png";
const MERMAID_IMG = "images/mermaid.png";
const DB_URL = "https://maddy-blast-default-rtdb.firebaseio.com";
