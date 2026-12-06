// Tab HTML templates. Depends on config.js being loaded first.
const TABS = {
  home: () => `
    <h2 style="margin-bottom: 0.6rem;">Welcome!</h2>
    <p style="margin: 0.4rem 0 0.4rem;"> Before you is the sum of my life's work. My magnum opus. </p>
    <p style="margin: 0.4rem 0 0.4rem;"> Check out my games, photos, venmo, and other various creations! Just pick a tab above to start exploring :)</p>
    <section class="news" aria-labelledby="news-heading">
      <h2 id="news-heading">Recent Stuff</h2>
      <div class="news-window">
        <div class="news-viewport">
          <div class="news-track">
            ${(() => {
              const newsItems = [
                { title: "Maddy Blast", image: MBLAST_IMG, url: C.MADDY_BLAST_URL, alt: "Fish for Maddy Blast" },
                { title: "Digi Cam Pics", image: FISH_IMG, url: C.MADDY_BLAST_URL, alt: "Fish for Group Pics" },
                { title: "Venmo", image: DONATE_IMG, url: C.MADDY_BLAST_URL, alt: "image for Venmo" },
                { title: "Maddy Clicker", image: FISH_IMG, url: C.MADDY_BLAST_URL, alt: "Fish for Maddy Clicker" },
                { title: "Venmo", image: DONATE_IMG, url: C.MADDY_BLAST_URL, alt: "Fish for Venmo" },
                { title: "The Nibbler", image: MERMAID_IMG, url: C.MADDY_BLAST_URL, alt: "Fish for The Nibbler video" }
              ];
              const groupHTML = newsItems.map(item => `
                <a class="news-item" href="${item.url}" target="_blank" rel="noopener" aria-label="${item.title}">
                  <img src="${item.image}" alt="${item.alt}">
                  <h3>${item.title}</h3>
                </a>
              `).join("");
              return `
                <div class="news-group">${groupHTML}</div>
                <div class="news-group">${groupHTML}</div>
              `;
            })()}
          </div>
        </div>
      </div>
    </section>
    <section class="fun-things" aria-labelledby="fun-things-heading">
      <h2 id="fun-things-heading" style="font-family: var(--px); font-size: 1.2rem; margin: 1.2rem 0; color: var(--sky-deep); text-shadow: 2px 2px 0 #fff;">Fun Things to Do</h2>
      <button class="release-fish-btn" id="release-fish" type="button">
        <span aria-hidden="true">🐟</span> Release the Fish
      </button>
    </section>
    <p><i>they're calling it the greatest website ever...</i></p>`,

  games: () => `
    <h2 style="text-align: center; font-size: 2rem;">Games</h2>
    <div class="grid-2">
      <a class="card" href="${C.MADDY_BLAST_URL}" target="_blank" rel="noopener">
        <img src="${MBLAST_IMG}" style="width: 100%; aspect-ratio: 612 / 392; object-fit: cover;" alt="Maddy Blast">
        <span class="badge live">play now</span>
      </a>
      <a class="card" href="${C.MADDY_BLAST_URL}" target="_blank" rel="noopener">
        <h3>Maddy Clicker</h3>
        <img src="${FISH_IMG}" style="width: 100%; aspect-ratio: 612 / 392; object-fit: cover;" alt="Maddy Blast">
        <h3>Coming Soon!</h3>
      </a>
    </div>`,

  stats: () => `
    <h2 style="text-align: center; font-size: 2rem;">Game Stats</h2>
    <div class="grid-2">
      <div class="card stat-card">
        <h3>Maddy Blast</h3>
        <ol id="lb" class="lb-list"><li class="none">Loading…</li></ol>
        <button id="lb-expand" class="btn" type="button">Expand ⤢</button>
      </div>
      <div class="card stat-card">
        <h3>Maddy Clicker</h3>
      </div>
    </div>`,

  videos: () => `
    <h2>Videos</h2>
    <div class="grid-2">
      ${C.YOUTUBE_EMBED_IDS.map(id => `
        <div class="video-wrap"><iframe src="https://www.youtube.com/embed/${id}" title="YouTube video" allowfullscreen loading="lazy"></iframe></div>`).join("")}
    </div>`,

  pictures: () => `
    <h2>Pictures</h2>
    <div class="grid-2">
      <a class="card" href="${C.PICTURES_URL}" target="_blank" rel="noopener">
        <img src="${FISH_IMG}" alt="Open the picture folder on Google Drive">
        <p>Open the full album on Google Drive</p>
      </a>
    </div>`,

  blog: () => `<h2>Blog</h2>`,

  suggestions: () => `
    <h2>Suggestions</h2>
    <p>Got an idea for a game, video or anything else? Tell me.</p>
    ${C.SUGGESTIONS_FORM_URL
      ? `<a class="card" href="${C.SUGGESTIONS_FORM_URL}" target="_blank" rel="noopener"><img src="${FISH_IMG}" alt="Send a suggestion"></a>`
      : `<div class="card" style="max-width:420px"><img src="${FISH_IMG}" alt="A fish"></div>`}`,

  about: () => `
    <div class="about">
      <h2>About Me</h2>
      <img class="about-img left md" src="${FISH_IMG}" alt="Fish">
      <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
      <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>
      <img class="about-img right sm" src="${FISH_IMG}" alt="Small fish">
      <p>Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris. Integer in mauris eu nibh euismod gravida.</p>
      <img class="about-img lg" src="${FISH_IMG}" alt="Big fish">
      <p>Praesent dapibus, neque id cursus faucibus, tortor neque egestas augue, eu vulputate magna eros eu erat. Aliquam erat volutpat. Nam dui mi, tincidunt quis, accumsan porttitor, facilisis luctus, metus.</p>
      <img class="about-img left sm" src="${FISH_IMG}" alt="Small fish">
      <p>Phasellus ultrices nulla quis nibh. Quisque a lectus. Donec consectetuer ligula vulputate sem tristique cursus. Nam nulla quam, gravida non, commodo a, sodales sit amet, nisi.</p>
      <img class="about-img right md" src="${FISH_IMG}" alt="Fish">
      <p>Pellentesque fermentum dolor. Aliquam quam lectus, facilisis auctor, ultrices ut, elementum vulputate, nunc. Sed adipiscing ornare risus. Morbi est est, blandit sit amet, sagittis vel, euismod vel, velit.</p>
    </div>`,

  pay: () => `
    <h2>Pay Me</h2>
    <p>If you like what I make, you can send a little something my way.</p>
    <a class="btn" href="${C.VENMO_URL}" target="_blank" rel="noopener">pay me money</a>`
};
