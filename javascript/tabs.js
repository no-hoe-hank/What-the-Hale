// Tab HTML templates. Depends on config.js being loaded first.
  //    <img src="https://lh3.googleusercontent.com/d/1OjSo648NO4baqRYprM6qWNJNslB9N1Cs">

// <p class="humanist" style="margin: 0.4rem 0 0.4rem; ">  </p>

// Edit each tab's paragraph and bullet text here. The tab keys match data-tab in index.html.
const TEDDY_COPY = {
  home: {
    paragraph: "Before you is the sum of my life's work. My magnum opus.",
    bullets: [
      { icon: "up.png", text: "Check out my games, photos, venmo, and other various creations! Just pick a tab above to start exploring :)" },
      { icon: "down.png", text: "This site is under construction, so check back often for new stuff! Also, if anything is broken, please let me know" }
    ]
  },
  games: {
    paragraph: "Check out the games I've made :)",
    bullets: [
      { icon: "star.png", text: "Stick around! Maddy-Clicker releases soon!" }
    ]
  },
  stats: {
    paragraph: "The Maddyblast scores...new and improved! Now with user histories!",
    bullets: [
      { icon: "star.png", text: "Someday MaddyClicker scores will be here too..." }
    ]
  },
  videos: {
    title: "My Filmography!!",   
    paragraph: "My Filmography!!",
    bullets: [
      { icon: "down.png", text: "I post my super sick video projects here" },
      { icon: "star.png", text: "If available, please please please read the descriptions of the videos lol" }
    ]
  },
  pictures: {
    paragraph: "No more asking me for the google drive link! Here it is forever and ever!!!",
    bullets: [
      ]
  },
  blog: {
    paragraph: "my blog.",
    bullets: [
      { icon: "down.png", text: "bloggy bloggy blog" }
    ]
  },
  suggestions: {
    paragraph: "suggestions",
    bullets: [
    ]
  },
  about: {
    paragraph: "Who am I, really?",
    bullets: [
      ]
  },
  pay: {
    paragraph: "",
    bullets: [
      { icon: "down.png", text: "you know you want to" }
    ]
  }
};

function renderTeddyMessage(tabName, title) {
  const copy = TEDDY_COPY[tabName] || TEDDY_COPY.home;
  return `
    <div class="teddy-message">
      <h2>${title}</h2>
      <p class="humanist">${copy.paragraph}</p>
      <ul class="teddy-list humanist">
        ${copy.bullets.map(({ icon, text }) => `
          <li><img class="bullet-icon" src="images/${icon}" alt=""><span>${text}</span></li>`).join("")}
      </ul>
    </div>`;
}

const TABS = {
  home: () => `
      <div class="teddy-section">
        <div class="teddy-image">
            <img src="images/clown.png" alt="Teddy">
        </div>
        ${renderTeddyMessage("home", "Welcome!")}
    </div>
      
    <section class="news" aria-labelledby="news-heading">
  <h2 id="news-heading">Recent Stuff</h2>
  <div class="news-window">
    <div class="news-viewport">
      <div class="news-track">
        ${(() => {
          const newsItems = [
            { title: "Maddy Blast", image: MBLAST_IMG, url: C.MADDY_BLAST_URL, alt: "Fish for Maddy Blast" },
            { title: "Digi Cam Pics", image: GRAY_WAVE_IMG, url: C.PICTURES_URL, alt: "Fish for Group Pics" },
            { title: "Venmo", image: DONATE_IMG, url: C.VENMO_URL, alt: "image for Venmo" },
            { title: "Maddy Clicker", image: FISH_IMG, url: C.MADDY_BLAST_URL, alt: "Fish for Maddy Clicker" },
            { title: "Venmo", image: DONATE_IMG, url: C.VENMO_URL, alt: "Fish for Venmo" },
            { title: "The Nibbler", image: MERMAID_IMG, url: C.MADDY_BLAST_URL, alt: "Fish for The Nibbler video" }
          ];

          const groupHTML = newsItems.map((item, idx) => `
            <a class="news-item news-glossy-3d" href="${item.url}" target="_blank" rel="noopener" aria-label="${item.title}">
              <!-- Top 7/4 Glossy Image Frame -->
              <div class="news-thumb">
                <img src="${item.image}" alt="${item.alt}">
              </div>

              <!-- Frutiger Aero Media Player Section -->
              <div class="aero-player" aria-hidden="true">
                <!-- Blue LCD Screen -->
                <div class="aero-lcd">
                  <div class="aero-lcd-top">
                    <span class="aero-time">▶ 0${idx + 1}:24</span>
                    <div class="aero-eq">
                      <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
                    </div>
                  </div>
                  <div class="aero-lcd-meta">MP3 320KBP 44KHZ STEREO</div>
                  <div class="aero-lcd-title">
                    <span>${item.title.toUpperCase()}</span>
                  </div>
                </div>

                <!-- Chrome & Aqua Transport Bar -->
                <div class="aero-controls">
                  <div class="aero-btns">
                    <span class="aero-btn aero-btn-main">❚❚</span>
                    <span class="aero-btn">■</span>
                    <span class="aero-btn">⏮</span>
                    <span class="aero-btn">⏭</span>
                  </div>
                  <div class="aero-seek">
                    <div class="aero-seek-fill"></div>
                    <span class="aero-thumb"></span>
                  </div>
                  <div class="aero-vol">
                    <span class="aero-speaker">🔊</span>
                    <div class="aero-vol-wedge"></div>
                  </div>
                </div>
              </div>
            </a>
          `).join("");

          return `
            <div class="news-group">${groupHTML}</div>
            <div class="news-group">${groupHTML}</div>
          `;
        })()}
          </div> <!-- news track -->
        </div> <!-- news viewport -->
      </div> <!-- news window -->
    </section>

    <section class="fun-things" aria-labelledby="fun-things-heading">
      <h2 id="fun-things-heading" style="font-family: var(--px); font-size: 1.2rem; margin: 1.2rem 0; color: var(--sky-deep); text-shadow: 2px 2px 0 #fff;">Fun Things to Do</h2>
      <button class="release-fish-btn" id="release-fish" type="button">
        <span aria-hidden="true">🐟</span> Release the Fish
      </button>
    </section>

    <section class="fun-things" aria-labelledby="fun-things-heading">
      <h2 id="fun-things-heading" style="font-family: var(--px); font-size: 1.2rem; margin: 1.2rem 0; color: var(--sky-deep); text-shadow: 2px 2px 0 #fff;">Check out the Chatboard!</h2>
      <div>
        <input type="text" id="blogName" maxlength="32" placeholder="Your name" aria-label="Your name" />
        <input type="text" id="messageInput" maxlength="300" placeholder="Type something..." aria-label="Message" />
        <button id="sendBtn">Send</button>
        <ul id="historyList"></ul>
      </div>
    </section>

    <p class="humanist"><i>they're calling it the greatest website ever...</i></p>`,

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
      <div class="card stat-card lb-card">
        <h3 class="lb-title">Maddy Blast</h3>
        <div id="lb" class="lb-grid"><div class="lb-empty">Loading…</div></div>
        <button id="lb-expand" class="btn btn-orange" type="button">Expand ⤢</button>
      </div>
      <div class="card stat-card chart-card">
        <h3 class="lb-title">Top 10 This Week</h3>
        <div class="chart-wrap"><canvas id="score-chart" role="img" aria-label="Line chart of the top 10 high scores over the past week"></canvas></div>
      </div>
    </div>`,

  videos: () => `
    <h2 style="margin-top: 1em;text-align: center;">Videos</h2>
    <div class="grid-2">
      ${C.YOUTUBE_EMBED_IDS.map(id => `
        <div class="video-wrap"><iframe src="https://www.youtube.com/embed/${id}" title="YouTube video" allowfullscreen loading="lazy"></iframe></div>`).join("")}
    </div>`,

pictures: () => `
    <h2 style="text-align: center; font-size: 2rem;">Pictures</h2>
    <p class="humanist" style="text-align: center;">Two whole ways to see my photos. You're living large!</p>
    <div class="pic-choices">
      <a class="pic-tile" href="${C.PICTURES_URL}" target="_blank" rel="noopener">
        <div class="glossy-3d-box"><img src="${GRAY_WAVE_IMG}" alt=""></div>
        <h3>The Photo Album</h3>
        <p class="humanist">here are all my digi-cam photos! how convienent!<br><span class="pic-lock">🔒 password required!!</span></p>
        <span class="btn btn-orange pic-btn">open the album ›</span>
      </a>
      <div class="pic-tile">
        <div class="pic-art pic-orbs" aria-hidden="true">
          <span class="orb" style="--c:255,105,180; --s:64px; left:8%;  top:16%"></span>
          <span class="orb" style="--c:160,110,255; --s:44px; left:30%; top:56%; animation-delay:-1.3s"></span>
          <span class="orb" style="--c:70,215,140;  --s:80px; left:52%; top:12%; animation-delay:-2.1s"></span>
          <span class="orb" style="--c:94,200,255;  --s:50px; left:78%; top:50%; animation-delay:-.6s"></span>
          <span class="orb" style="--c:255,235,110; --s:34px; left:68%; top:8%;  animation-delay:-3s"></span>
        </div>
        <h3>Pop Some Bubbles</h3>
        <p class="humanist">release bubbles!!! (double-click to pop them)</p>
        <button class="btn btn-orange pic-btn" id="bubble-release" type="button">Bubble me!</button>
      </div>
    </div>`,

blog: () => `<h2>Blog</h2>
    <div class="glossy-3d-box">
    <img src="${MBLAST_IMG}" alt="Maddy Blast logo">
    </div>
    <div class="aero-wizard-orb">
    <img src="${WIZARD_IMG}" alt="Frutiger Aero Wizard">
    </div>
    <iframe src="https://www3.cbox.ws/box/?boxid=3562907&boxtag=WMfbuy" width="100%" height="450" allowtransparency="yes" allow="autoplay" frameborder="0" marginheight="0" marginwidth="0" scrolling="auto"></iframe>	
  
    <div>
      <input type="text" id="blogName" maxlength="32" placeholder="Your name" aria-label="Your name" />
      <input type="text" id="messageInput" maxlength="300" placeholder="Type something..." aria-label="Message" />
      <button id="sendBtn">Send</button>
      <ul id="historyList"></ul>
    </div>


    <div class="chatboard is-live" id="liveChat">
      <div class="cb-titlebar">
        <span class="cb-orb"></span>
        <span class="cb-title">Fish Lounge - #general</span>
        <span class="cb-controls"><span class="cb-btn min"></span><span class="cb-btn max"></span><span class="cb-btn close"></span></span>
      </div>
      <div class="cb-topic"><b>Topic:</b> say hi! (new messages show "is typing..." for 10 seconds first)</div>
      <div class="cb-body">
        <aside class="cb-users">
          <h4 class="cb-users-title" id="cbUsersTitle">IN CHAT - 0</h4>
          <div id="cbUsers"></div>
        </aside>
        <div class="cb-feed" id="cbFeed"><div class="cb-system">Loading messages...</div></div>
      </div>
      <form class="cb-inputbar" id="cbForm" autocomplete="off">
        <input class="cb-input cb-name" id="cbName" maxlength="16" placeholder="Your name" aria-label="Your name">
        <input class="cb-input cb-text" id="cbText" maxlength="300" placeholder="Type a message..." aria-label="Message">
        <button class="cb-send" id="cbSend" type="submit">SEND</button>
      </form>
      <div class="cb-statusbar">
        <span><span class="cb-dot online" id="cbDot"></span><span id="cbStatus">Connecting...</span><span class="cb-signal"><i></i><i></i><i></i><i></i></span></span>
        <span id="cbCount"></span>
      </div>
    </div>

  

  `,

  suggestions: () => `
    <h2>Suggestions</h2>
    <p class="humanist">Got an idea for a game, video or anything else? Tell me.</p>
    <div class="guestbook-frame">
      <iframe src="https://pringle.atabook.org" title="Guestbook" loading="lazy"></iframe>
    </div>
    
    <!-- A chatboard. Every line below is hand-written: copy any block, paste it, and edit the text.
     Put the whole thing inside a tab's template string in tabs.js (or any HTML).
     Colours: add pfp-blue / pfp-pink / pfp-purple / pfp-green / pfp-orange / pfp-red / pfp-teal / pfp-yellow
     to a .chat-msg or .cb-user. Messages from "you" use .chat-msg.is-me (shown on the right, in orange). -->

    <div class="chatboard">
      <div class="cb-titlebar">
        <span class="cb-orb"></span>
        <span class="cb-title">Fish Lounge - #general</span>
        <span class="cb-controls"><span class="cb-btn min"></span><span class="cb-btn max"></span><span class="cb-btn close"></span></span>
      </div>

      <div class="cb-topic"><b>Topic:</b> fish, bubbles, and the greatest website ever</div>

      <div class="cb-body">

        <aside class="cb-users">
          <h4 class="cb-users-title">ONLINE - 4</h4>
          <div class="cb-user pfp-pink">   <span class="chat-pfp"><img src="images/icon1.png" alt=""></span><span class="cb-user-name">Maddy</span><span class="cb-dot online"></span></div>
          <div class="cb-user pfp-green">  <span class="chat-pfp"><img src="images/icon1.png" alt=""></span><span class="cb-user-name">Bubbles</span><span class="cb-dot online"></span></div>
          <div class="cb-user pfp-purple"> <span class="chat-pfp"><img src="images/icon1.png" alt=""></span><span class="cb-user-name">Aero_Kid</span><span class="cb-dot away"></span></div>
          <div class="cb-user pfp-orange"> <span class="chat-pfp"><img src="images/icon1.png" alt=""></span><span class="cb-user-name">Hannah</span><span class="cb-dot online"></span></div>
        </aside>

        <div class="cb-feed">

          <div class="cb-date">SAT, DEC 12</div>
          <div class="cb-system">Maddy joined the room</div>

          <div class="chat-msg pfp-pink">
            <span class="chat-pfp"><img src="images/icon1.png" alt=""></span>
            <div class="chat-main">
              <div class="chat-meta"><b class="chat-name">Maddy</b><time class="chat-time">3:52 AM</time></div>
              <p class="chat-bubble">ok wait, is this site actually finished??</p>
              <p class="chat-bubble">the bubbles are SO good</p>
            </div>
          </div>

          <div class="chat-msg is-me pfp-orange">
            <span class="chat-pfp"><img src="images/icon1.png" alt=""></span>
            <div class="chat-main">
              <div class="chat-meta"><time class="chat-time">3:53 AM</time><b class="chat-name">Hannah</b></div>
              <p class="chat-bubble">never finished. only under construction forever</p>
            </div>
          </div>

          <div class="cb-system">Bubbles joined the room</div>

          <div class="chat-msg pfp-green">
            <span class="chat-pfp"><img src="images/icon1.png" alt=""></span>
            <div class="chat-main">
              <div class="chat-meta"><b class="chat-name">Bubbles</b><time class="chat-time">3:55 AM</time></div>
              <p class="chat-bubble">did someone say bubbles</p>
            </div>
          </div>

          <div class="chat-msg pfp-purple">
            <span class="chat-pfp"><img src="images/icon1.png" alt=""></span>
            <div class="chat-main">
              <div class="chat-meta"><b class="chat-name">Aero_Kid</b><time class="chat-time">3:56 AM</time></div>
              <p class="chat-bubble">testing testing testing</p>
            </div>
          </div>

          <div class="cb-typing pfp-pink">Maddy is typing <i></i><i></i><i></i></div>

        </div>
      </div>

      <div class="cb-inputbar">
        <div class="cb-input">This board is read-only</div>
        <div class="cb-send">SEND</div>
      </div>

      <div class="cb-statusbar">
        <span><span class="cb-dot online"></span>Connected<span class="cb-signal"><i></i><i></i><i></i><i></i></span></span>
        <span>4 online</span>
      </div>

    </div>
        
    
    `,
    

      //class="humanist";style="text-align: center;"
            //<img class="about-img left md" src="${WIZARD_IMG}" alt="Big wizard">
            //https://drive.google.com/file/d/1BllzqpQKTXyC0nZEXHqDvribh4sbCw3Q/view?usp=drive_link
            //`https://lh3.googleusercontent.com/d/1qMX4ZtUO1AuxivHMjAg_eudy_HMLoqt-

            //https://drive.google.com/file/d/1tP3-iv-ESHiMxEdgtq2H__Kw48ZBlmN3/view?usp=sharing
            //https://drive.google.com/file/d/1qMX4ZtUO1AuxivHMjAg_eudy_HMLoqt-/view?usp=drive_link
            //https://lh3.googleusercontent.com/d/1hReGZqRBUeOKi14p7dJdQ0wxchaU-Q9c
            //https://drive.google.com/file/d/1392Y7f4zsr14CZ0IHMOS99mHT0P0_jIZ/view?usp=sharing
            //https://drive.google.com/file/d/1hReGZqRBUeOKi14p7dJdQ0wxchaU-Q9c/view?usp=sharing
            //

  about: () => `
    <div class="about">
      <h2 style="text-align: center;">About Me</h2>
      <div class="aero-wizard-orb">
      <img src="${WIZARD_IMG}" alt="Frutiger Aero Wizard">
      </div>
      <img class="about-img2 left md" src="${JESTER_IMG}" alt="Small jester" style="margin-top: 3em">
      <img class="about-img2 right md" src="${EAGLE_IMG}" alt="medium eagle">
      <p class="humanist">Many of those who know me are, by extension, familiar with my record of philanthropy, animal philanthropy, catching bullets with my bare hands, and rescuing babies from very tall burning buildings. Oddly enough, those things have a near-limitless supply of babies, and stranger still, I'm always standing right there to catch them.</p>
      <p class="humanist">Anyway.</p>
      <img class="about-img right sm" src="https://lh3.googleusercontent.com/d/1BllzqpQKTXyC0nZEXHqDvribh4sbCw3Q" alt="Small fish">
      <p class="humanist">I'll start with my birth, because I don't remember anything before that. </p>
      <p class="humanist">In the winter of 2005, in a remote corner of Buncombe County, North Carolina, I was to be born in a one-room cabin that my parents hewed by hand. As my mother went into labor, a brutal blizzard descended on our modest hand-hewn homestead. The snow piled up quickly, ferociously. By Noon, all of the short folk amongst us were lost.</p> 
      <p class="humanist">But that didn't stop me.</p> 
      <p class="humanist">When the moment was right, I took a deep breath, brushed myself off, and <i>leapt</i> from the womb.</p> 
      <img class="about-img left md" style="width: 250px" src="https://lh3.gleusercontent.com/d/1qMX4ZtUO1AuxivHMjAg_eudy_HMLoqt-" alt="Fish">
      <p class="humanist">Unfortunately, at that very moment, my father was testing whether our door still worked, which, of course means opening it, leaving it open, and then walking away. He couldn't have known that I'd arrive into this world with such a powerful velocity that I would shoot across the room, out the door, and into several feet of snow.</p>
      <p class="humanist">Naturally, as I slid, I frantically scanned my surroundings for something that might get me out of this mess. Success! Deftly, I nabbed two small, flat sticks, climbed aboard and rode them all the way down the mountain.</p> 
      <p class="humanist">And that is the story of how I learned to ski.</p> 
      <p class="humanist">Curiously, when I reached the bottom, naked, gooped up, riding hand-hewn skis, I ran into three very wise-looking men. They informed me they were searching for a newborn. They showed me the gifts intended for said newborn, but I reminded them that babies are probably not very interested in perfumes and precious metals. They had not anticipated this.</p>
      <p class="humanist">Then we bid our farewells. They told me I was a very smart dog, and I wished them the best of luck finding their Mariah. And then I flew all the way back to my house.</p>
      <p class="humanist">I'm kidding, that was a lie. I walked. I would never lie to you!</p>
      <img class="about-img right md" src="https://lh3.googleusercontent.com/d/1tP3-iv-ESHiMxEdgtq2H__Kw48ZBlmN3" alt="Fish">
      <img class="about-img left lg" src="https://lh3.googleusercontent.com/d/1392Y7f4zsr14CZ0IHMOS99mHT0P0_jIZ" alt="Fish">


      </div>`,
//https://drive.google.com/file/d/1O8jyeywEdYfM6Dba2hFuORIqq5KguhJQ/view?usp=drive_link
  pay: () => `
    <h2>Pay Me</h2>
    <p>If you like what I make, you can send a little something my way.</p>
    <a class="btn" id="pay-btn" href="${C.VENMO_URL}" target="_blank" rel="noopener">pay me money</a>`
};
