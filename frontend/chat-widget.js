(function () {
  // Don't reinitialize if already present
  if (document.getElementById("golden-assistant")) {
    return;
  }

  // Inject styles
  const styles = document.createElement("style");
  styles.textContent = `
    .assistant-shell {
      position: fixed;
      left: 24px;
      bottom: 24px;
      z-index: 120;
    }

    .assistant-toggle {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      min-width: 236px;
      padding: 0 18px 0 14px;
      min-height: 60px;
      border: 1px solid rgba(255, 189, 8, 0.34);
      border-radius: 999px;
      color: #fff;
      background: linear-gradient(140deg, rgba(9, 10, 13, 0.95), rgba(30, 28, 21, 0.92));
      box-shadow: 0 18px 38px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.12);
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
      cursor: pointer;
    }

    .assistant-toggle:hover {
      transform: translateY(-3px);
      border-color: rgba(255, 189, 8, 0.6);
      box-shadow: 0 22px 42px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.16);
    }

    .assistant-icon {
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      color: #070809;
      background: linear-gradient(145deg, #c8952d, #ffe27a);
      font-size: 16px;
      font-weight: 900;
      box-shadow: 0 10px 18px rgba(200, 149, 45, 0.24);
    }

    .assistant-copy {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      text-align: left;
    }

    .assistant-copy strong {
      font-size: 14px;
      font-weight: 800;
    }

    .assistant-copy small {
      color: rgba(255, 255, 255, 0.74);
      font-size: 12px;
    }

    .assistant-panel {
      position: absolute;
      left: 0;
      bottom: 78px;
      display: flex;
      flex-direction: column;
      width: min(380px, calc(100vw - 32px));
      max-height: min(70vh, 560px);
      padding: 16px;
      border: 1px solid rgba(255, 189, 8, 0.22);
      border-radius: 24px;
      color: #fff;
      background: rgba(7, 8, 9, 0.94);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.38);
      backdrop-filter: blur(18px);
    }

    .assistant-panel[hidden] {
      display: none;
    }

    .assistant-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 12px;
    }

    .assistant-kicker {
      margin: 0 0 4px;
      color: #c8952d;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.24em;
      text-transform: uppercase;
    }

    .assistant-header h2 {
      margin: 0;
      font-size: 18px;
      font-weight: 800;
    }

    .assistant-close {
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
      border: 0;
      border-radius: 50%;
      color: #fff;
      background: rgba(255, 255, 255, 0.08);
      font-size: 18px;
      cursor: pointer;
      transition: background 0.2s ease;
    }

    .assistant-close:hover {
      background: rgba(255, 189, 8, 0.2);
    }

    .assistant-messages {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 10px;
      min-height: 220px;
      max-height: 340px;
      padding: 8px;
      overflow: auto;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.03);
    }

    .assistant-bubble {
      max-width: 88%;
      padding: 12px 14px;
      border-radius: 16px 16px 16px 6px;
      background: rgba(255, 255, 255, 0.08);
      color: #fff;
      font-size: 14px;
      line-height: 1.55;
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .assistant-bubble--user {
      align-self: flex-end;
      border-radius: 16px 16px 6px 16px;
      background: linear-gradient(135deg, rgba(200, 149, 45, 0.92), rgba(255, 198, 67, 0.88));
      color: #070809;
      font-weight: 700;
      border: none;
    }

    .assistant-suggestions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 12px 0;
    }

    .assistant-chip {
      padding: 8px 12px;
      border: 1px solid rgba(255, 189, 8, 0.24);
      border-radius: 999px;
      color: #fff;
      background: rgba(255, 255, 255, 0.05);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.2s ease, border-color 0.2s ease;
    }

    .assistant-chip:hover {
      background: rgba(255, 189, 8, 0.15);
      border-color: rgba(255, 189, 8, 0.44);
    }

    .assistant-form {
      display: flex;
      gap: 8px;
    }

    .assistant-form input {
      flex: 1;
      min-height: 46px;
      padding: 0 14px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 999px;
      color: #fff;
      background: rgba(255, 255, 255, 0.08);
      outline: none;
      font-family: inherit;
    }

    .assistant-form input::placeholder {
      color: rgba(255, 255, 255, 0.52);
    }

    .assistant-form input:focus {
      border-color: rgba(255, 189, 8, 0.44);
      box-shadow: inset 0 0 0 1px rgba(255, 189, 8, 0.1);
    }

    .assistant-form button {
      min-width: 86px;
      min-height: 46px;
      border: 0;
      border-radius: 999px;
      color: #070809;
      background: linear-gradient(135deg, #c8952d, #ffe27a);
      font-weight: 800;
      cursor: pointer;
      transition: transform 0.2s ease;
    }

    .assistant-form button:hover {
      transform: translateY(-2px);
    }

    body.has-assistant-panel .whatsapp-help {
      opacity: 0;
      pointer-events: none;
      transform: translateY(10px);
    }

    @media (max-width: 960px) {
      .assistant-panel {
        position: fixed;
        left: 16px;
        right: 16px;
        bottom: 96px;
        width: auto;
        max-width: none;
      }
    }

    @media (max-width: 640px) {
      .assistant-shell {
        left: 14px;
        bottom: 14px;
        width: calc(50vw - 21px);
      }

      .assistant-toggle {
        min-width: auto;
        width: 100%;
        min-height: 50px;
        padding: 0 10px;
        justify-content: center;
        gap: 8px;
      }

      .assistant-icon {
        width: 26px;
        height: 26px;
        flex: 0 0 26px;
        font-size: 13px;
      }

      .assistant-copy {
        min-width: 0;
      }

      .assistant-copy strong {
        max-width: 100%;
        overflow: hidden;
        font-size: 11px;
        line-height: 1.1;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .assistant-copy small {
        display: none;
      }

      .assistant-panel {
        left: 10px;
        right: 10px;
        bottom: 76px;
        max-height: min(78dvh, 560px);
        padding: 12px;
        border-radius: 18px;
        box-sizing: border-box;
      }

      .assistant-messages {
        min-height: 180px;
        max-height: 42dvh;
      }

      .assistant-form {
        align-items: stretch;
      }

      .assistant-form input {
        min-width: 0;
      }

      .assistant-form button {
        min-width: 68px;
      }
    }
  `;
  document.head.appendChild(styles);

  // Inject HTML
  const shell = document.createElement("div");
  shell.className = "assistant-shell";
  shell.id = "golden-assistant";
  shell.setAttribute("aria-live", "polite");
  shell.innerHTML = `
    <button class="assistant-toggle" id="assistant-toggle" type="button" aria-controls="assistant-panel" aria-expanded="false">
      <span class="assistant-icon" aria-hidden="true">✦</span>
      <span class="assistant-copy">
        <strong>Ask Golden Plate</strong>
        <small>Menu, hours & orders</small>
      </span>
    </button>

    <div class="assistant-panel" id="assistant-panel" hidden>
      <div class="assistant-header">
        <div>
          <p class="assistant-kicker">AI concierge</p>
          <h2>Golden Plate Assistant</h2>
        </div>
        <button class="assistant-close" id="assistant-close" type="button" aria-label="Close chat">
          ×
        </button>
      </div>

      <div class="assistant-messages" id="assistant-messages">
        <div class="assistant-bubble assistant-bubble--bot">
          Welcome! I can suggest meals, explain our menu, and help with orders or location questions.
        </div>
      </div>

      <div class="assistant-suggestions" aria-label="Suggested prompts">
        <button class="assistant-chip" type="button" data-suggest="What do you recommend today?">Recommend a meal</button>
        <button class="assistant-chip" type="button" data-suggest="Do you deliver to my area?">Delivery help</button>
        <button class="assistant-chip" type="button" data-suggest="What are your opening hours?">Opening hours</button>
      </div>

      <form class="assistant-form" id="assistant-form">
        <input id="assistant-input" type="text" autocomplete="off" placeholder="Ask about the menu or your order..." />
        <button type="submit">Send</button>
      </form>
    </div>
  `;
  document.body.appendChild(shell);

  // Set up event listeners
  const toggleButton = document.getElementById("assistant-toggle");
  const closeButton = document.getElementById("assistant-close");
  const panel = document.getElementById("assistant-panel");
  const messages = document.getElementById("assistant-messages");
  const form = document.getElementById("assistant-form");
  const input = document.getElementById("assistant-input");
  const suggestionButtons = panel.querySelectorAll(".assistant-chip");

  const addMessage = (text, role = "bot") => {
    const bubble = document.createElement("div");
    bubble.className = `assistant-bubble assistant-bubble--${role}`;
    bubble.textContent = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  };

  const isMealSuggestionRequest = (message) => {
    const normalized = message.toLowerCase();

    return (
      normalized.includes("lunch") ||
      normalized.includes("launch") ||
      normalized.includes("lauch") ||
      normalized.includes("recommend") ||
      normalized.includes("suggest") ||
      normalized.includes("choose") ||
      normalized.includes("today")
    );
  };

  const createLocalReply = (message) => {
    const normalized = message.toLowerCase();

    if (
      normalized.includes("name") ||
      normalized.includes("restaurant") ||
      normalized.includes("resturant") ||
      normalized.includes("branch") ||
      normalized.includes("called")
    ) {
      return "Our restaurant is The Golden Plate. The main kitchen shown on this site is at 12 Golden Plate Avenue, Victoria Island, Lagos.";
    }

    if (normalized.includes("address") || normalized.includes("where") || normalized.includes("located")) {
      return "The Golden Plate is located at 12 Golden Plate Avenue, off Adeola Odeku Street, Victoria Island, Lagos.";
    }

    if (isMealSuggestionRequest(message)) {
      return "For lunch, I recommend Fried Rice if you want something filling and easy, Chicken & Chips if you want comfort food, or Spaghetti if you want a lighter plate. My top pick today is Fried Rice with grilled chicken.";
    }

    if (normalized.includes("deliver") || normalized.includes("delivery") || normalized.includes("location")) {
      return "We deliver around Victoria Island, Lekki Phase 1, Ikoyi, Oniru, Marina, and Surulere. Share your exact area and I can help you choose delivery or pickup.";
    }

    if (normalized.includes("hour") || normalized.includes("open") || normalized.includes("close")) {
      return "We are ready to serve fresh meals daily. For exact hours, choose your nearest Golden Plate location or ask about a specific branch.";
    }

    if (normalized.includes("menu") || normalized.includes("order") || normalized.includes("buy")) {
      return "You can order from our menu, or I can help you choose between rice meals, pasta, grills, chicken, seafood, desserts, and quick bites.";
    }

    return "I can help with lunch ideas, menu suggestions, delivery, opening hours, and ordering questions for The Golden Plate.";
  };

  const setPanelOpen = (isOpen) => {
    if (isOpen) {
      panel.removeAttribute("hidden");
      toggleButton.setAttribute("aria-expanded", "true");
      document.body.classList.add("has-assistant-panel");
      input.focus();
    } else {
      panel.setAttribute("hidden", "");
      toggleButton.setAttribute("aria-expanded", "false");
      document.body.classList.remove("has-assistant-panel");
    }
  };

  toggleButton.addEventListener("click", () => {
    const isHidden = panel.hasAttribute("hidden");
    setPanelOpen(isHidden);
  });

  closeButton.addEventListener("click", (e) => {
    e.stopPropagation();
    setPanelOpen(false);
  });

  suggestionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const prompt = button.dataset.suggest || "";
      if (!prompt) {
        return;
      }
      input.value = prompt;
      form.requestSubmit();
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = input.value.trim();

    if (!message) {
      return;
    }

    addMessage(message, "user");
    input.value = "";
    input.disabled = true;

    const typingBubble = document.createElement("div");
    typingBubble.className = "assistant-bubble assistant-bubble--bot";
    typingBubble.textContent = "Thinking...";
    messages.appendChild(typingBubble);
    messages.scrollTop = messages.scrollHeight;

    try {
      if (isMealSuggestionRequest(message)) {
        typingBubble.remove();
        addMessage(createLocalReply(message), "bot");
        return;
      }

      const baseUrl = window.GoldenPlateApiBase || "http://localhost:4000/api";
      const response = await fetch(`${baseUrl}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      });

      const data = await response.json();
      typingBubble.remove();

      if (!response.ok) {
        throw new Error(data.message || "Assistant could not respond");
      }

      addMessage(data.reply || createLocalReply(message), "bot");
    } catch (error) {
      typingBubble.remove();
      addMessage(createLocalReply(message), "bot");
    } finally {
      input.disabled = false;
      input.focus();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hasAttribute("hidden")) {
      setPanelOpen(false);
    }
  });
})();
