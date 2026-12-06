// Browser entry point: tab navigation and page initialization.
const content = document.getElementById("content");
const tabButtons = document.querySelectorAll(".tab");
document.getElementById("year").textContent = new Date().getFullYear();
const statsController = createStatsController();

function showTab(name) {
  if (!TABS[name]) name = "home";
  content.innerHTML = TABS[name]();
  tabButtons.forEach((button) => {
    const isActive = button.dataset.tab === name;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-current", isActive ? "page" : "false");
  });

  if (name === "stats") statsController.mount();
  else statsController.unmount();

  if (name === "home") {
    document.getElementById("release-fish")?.addEventListener("click", releaseFish);
  }

  if (location.hash !== `#${name}`) history.replaceState(null, "", `#${name}`);
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => showTab(button.dataset.tab));
});
window.addEventListener("hashchange", () => showTab(location.hash.slice(1)));
showTab(location.hash.slice(1) || "home");
