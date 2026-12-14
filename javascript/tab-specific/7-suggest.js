(function () {
  const chatboardHTML = `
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
`;

  function mountChatboard(targetSelector = "#chatboard-mount") {
    const container = document.querySelector(targetSelector);
    if (!container) {
      console.warn(`Chatboard target "${targetSelector}" not found.`);
      return;
    }
    container.innerHTML = chatboardHTML.trim();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => mountChatboard());
  } else {
    mountChatboard();
  }

  // Optional: expose a helper if you want to render into a custom element manually
  window.mountChatboard = mountChatboard;
})();



