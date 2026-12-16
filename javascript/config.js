// Shared site settings and assets. Loaded first by index.html.
const SITE_CONFIG = {
  MADDY_BLAST_URL: "https://no-hoe-hank.github.io/maddy-blast/",
  MADDY_CLICKER_URL: null,
  VENMO_URL: "https://venmo.com/u/maddydulin1124",
  BLOG_URL: "https://YOURBLOG.blogspot.com",
  PICTURES_URL: "https://drive.google.com/drive/folders/1XS8tkUNZwayAvgnSYQZqInGR9Vt_6DR7?usp=drive_link",
  // Public Google Drive image file IDs used by the floating picture bubbles.
  BUBBLE_IMAGE_IDS: ["1OjSo648NO4baqRYprM6qWNJNslB9N1Cs", "1JSEmpvHNmYCSc63TbT6hjXCqarIOeDwj", "1_h36-9PDr5wkYr7rDx5e5wGYN4rjqXhW", "1uj1q0zqrex-vGkVwrbNiezk23_fFMAxG","1OJWh-k_SD1AVpffzjhzzCU8d5trGvpOH","1RT-ZRP9oMY_90pZwtMUrHx9bttpf1Keo","1Xfox_4RJsfZ7YxUr85RvGiEXXNtRuZef","12N3BCFZt1RZ7t887IIl8UxgskXFayRsv", "1Ny5eZ55xkQ7_38V7eLVxa9_wkh4u-L4p","1enN4LXTMksnvUta2YUpkCaSvduuDS6pj"],
  chatroom_FORM_URL: null,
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
const GRAY_WAVE_IMG = "images/grey.png";
const WIZARD_IMG = "images/wizard.png";
const JESTER_IMG = "images/jester.png";
const EAGLE_IMG = "images/eagle.png";
const PFP_IMG = "images/Icon1.png";

const DB_URL = "https://maddy-blast-default-rtdb.firebaseio.com";


/**
 * 
 *     /${C.chatroom_FORM_URL
   //   ? `<a class="card" href="${C.chatroom_FORM_URL}" target="_blank" rel="noopener"><img src="${FISH_IMG}" alt="Send a suggestion"></a>`
   //   : `<div class="card" style="max-width:420px"><img src="${FISH_IMG}" alt="A fish"></div>`
 //   }
 */

/*
git status -s images
git add images\donate.png                         
git commit -m "added more image"     

PS C:\Users\Dale\Desktop\site> git push  

git rm path/to/your-file.txt
git commit -m "Remove your-file.txt"
git push

git rm path/to/file1.txt path/to/file2.txt images/old-photo.png
git commit -m "Remove multiple unused files"
git push


*/
