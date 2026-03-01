/**
 * Page interaction module.
 * Encapsulates all reading from and writing to the Etherscan page DOM.
 * No parsing, rendering, or data logic — purely DOM access.
 */

/**
 * Extract raw transaction input hex from the Etherscan page DOM.
 * Tries the hidden span#rawinput first, then falls back to textarea#inputdata.
 */
export function extractRawInputHex(): string | null {
  // Etherscan puts raw hex in a hidden span#rawinput
  const rawinput = document.getElementById("rawinput");
  if (rawinput) {
    const text = rawinput.textContent?.trim();
    if (text?.startsWith("0x")) return text;
  }

  // Fallback: try the textarea#inputdata
  const textarea = document.getElementById(
    "inputdata",
  ) as HTMLTextAreaElement | null;

  if (textarea) {
    const text = textarea.value || textarea.textContent || "";
    const lines = text.split("\n");
    let hex = "";

    for (const line of lines) {
      const trimmed = line.trim();

      if (trimmed.startsWith("MethodID:")) {
        hex = trimmed.replace("MethodID:", "").trim();
      } else if (trimmed.match(/^\[\d+\]:/)) {
        hex += trimmed.replace(/^\[\d+\]:\s*/, "").trim();
      }
    }

    if (hex) return hex;
  }

  return null;
}

/**
 * Inject card elements into the page above the "More Details" card.
 * Falls back to appending to the main content area.
 */
export function injectCards(cards: HTMLElement[]): void {
  // Inject as sibling cards before the main details card (above "More Details")
  const inputDataTextarea = document.getElementById("inputdata");

  if (inputDataTextarea) {
    const parentCard = inputDataTextarea.closest(".card");

    if (parentCard?.parentElement) {
      for (const card of cards) {
        parentCard.parentElement.insertBefore(card, parentCard);
      }

      initPopovers();
      return;
    }
  }

  // Fallback: append to main content area
  const mainContent =
    document.querySelector("#ContentPlaceHolder1_maintable") ||
    document.querySelector(".card.mb-1") ||
    document.querySelector("main");

  if (mainContent) {
    for (const card of cards) {
      mainContent.appendChild(card);
    }

    initPopovers();
  }
}

/**
 * Initialize Bootstrap popovers on our injected elements.
 * With world: "MAIN" in manifest.json, the content script runs in the page's
 * main world and can directly access window.bootstrap.
 * Retries with 200ms intervals to handle Bootstrap loading race conditions.
 */
export function initPopovers(retries = 20): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bs = (window as any).bootstrap;

  if (!bs?.Popover) {
    if (retries > 0) {
      setTimeout(() => initPopovers(retries - 1), 200);
    }
    return;
  }

  const triggers = document.querySelectorAll('.cd-decoded-card [data-bs-toggle="popover"]');
  triggers.forEach((el) => {
    try {
      new bs.Popover(el);
    } catch {
      // Already initialized or Bootstrap error — ignore
    }
  });
}

/**
 * Attach delegated click handler for truncated hex values.
 * Clicking toggles between preview (truncated) and full hex.
 */
export function initTruncatedHexHandlers(): void {
  const cards = document.querySelectorAll(".cd-decoded-card");

  cards.forEach((card) => {
    card.addEventListener("click", (e: Event) => {
      const target = (e.target as HTMLElement).closest(".cd-truncated-hex");
      if (!target) return;

      const preview = target.querySelector(".cd-hex-preview") as HTMLElement | null;
      const full = target.querySelector(".cd-hex-full") as HTMLElement | null;
      if (!preview || !full) return;

      const isExpanded = full.style.display !== "none";
      preview.style.display = isExpanded ? "" : "none";
      full.style.display = isExpanded ? "none" : "";

      // Toggle full-width class on the parent badge so it can expand
      const badge = target.closest(".badge");
      if (badge) {
        badge.classList.toggle("cd-badge-expanded", !isExpanded);
      }
    });
  });
}
