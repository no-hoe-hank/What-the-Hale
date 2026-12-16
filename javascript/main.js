// Browser entry point: tab navigation and page initialization.
const content = document.getElementById("content");
const tabButtons = document.querySelectorAll(".tab");
document.getElementById("year").textContent = new Date().getFullYear();

//const statsController = createStatsController();
//const moneyButtons = createMoneyButtons({ url: C.VENMO_URL, label: "pay me money" });
const TEDDY_ON_DESKTOP = ["videos"]; 

function showTab(name) {
  if (!TABS[name]) name = "home";
  window.liveChat?.stop();
  content.innerHTML = TABS[name]();

  if (name === "home" || name === "blog" || name === "chatroom") window.initCloudflareBlog();

  if (name !== "home") {
    // games = clown1, stats = clown2, and so on in tab order
    const n = [...tabButtons].findIndex((b) => b.dataset.tab === name);
    const pageTitle = content.querySelector("h2");
    const teddyTitle = TEDDY_COPY[name]?.title || pageTitle?.textContent.trim() || name;    pageTitle?.classList.add("tab-page-title");
    content.insertAdjacentHTML("afterbegin", `
      <div class="teddy-section teddy-injected${TEDDY_ON_DESKTOP.includes(name) ? "" : " teddy-only"}">
        <div class="teddy-image">
          <img src="images/clown${n}.png" alt="Teddy" onerror="this.onerror=null;this.src='images/clown.png'">
        </div>
        ${renderTeddyMessage(name, teddyTitle)}
      </div>`);
  }
  //content.querySelector(".teddy-section").insertAdjacentHTML("beforeend", `
    //<span class="scroll-hint left" aria-hidden="true">‹ scroll</span>
    //<span class="scroll-hint right" aria-hidden="true">scroll ›</span>`);


  tabButtons.forEach((button) => {
    const isActive = button.dataset.tab === name;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-current", isActive ? "page" : "false");

  });

  if (name === "blog") window.liveChat?.start();

  // Only poll the leaderboard while the stats tab is open

  if (name === "stats") statsController.mount();
  else statsController.unmount();

  if (name === "home") {
    document.getElementById("release-fish")?.addEventListener("click", releaseFish);
  }
  if (name === "pictures") {
    bubbleField.start();
    document.getElementById("bubble-release")?.addEventListener("click", () => bubbleField.release(6));
  } else {
    bubbleField.stop();
  }
  //moneyButtons.stopPayChaser();
  moneyButtons.setRoamerActive(name !== "pay");

  if (name === "chatroom") window.liveChat?.start();


  if (name === "pay") {
    moneyButtons.startPayChaser(document.getElementById("pay-btn"));
  }


  if (location.hash !== `#${name}`) history.replaceState(null, "", `#${name}`);
}
const statsController = createStatsController();
const moneyButtons = createMoneyButtons({ url: C.VENMO_URL, label: "pay me money" });
const bubbleField = createBubbleField({ ids: C.BUBBLE_IMAGE_IDS });



tabButtons.forEach((button) => {
  button.addEventListener("click", () => showTab(button.dataset.tab));
});
window.addEventListener("hashchange", () => showTab(location.hash.slice(1)));
showTab(location.hash.slice(1) || "home");
