const tabs = [...document.querySelectorAll("[data-tab]")];
const panels = [...document.querySelectorAll("[data-panel]")];
const mobileQuery = window.matchMedia("(max-width: 700px)");
const toast = document.querySelector(".toast");
const copyDialog = document.querySelector("#copy-dialog");
const copyDialogInput = document.querySelector("#copy-dialog-input");
let activeTab = "wechat";
let toastTimer;

function showManualCopy(text) {
  copyDialogInput.value = text;
  if (!copyDialog.open) {
    copyDialog.showModal();
  }
  requestAnimationFrame(() => {
    copyDialogInput.focus();
    copyDialogInput.select();
  });
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}

function syncPaymentView() {
  tabs.forEach((tab) => {
    const selected = tab.dataset.tab === activeTab;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });

  panels.forEach((panel) => {
    panel.hidden = mobileQuery.matches && panel.dataset.panel !== activeTab;
  });
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    activeTab = tab.dataset.tab;
    syncPaymentView();
  });

  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const current = tabs.indexOf(tab);
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (current + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) %
            tabs.length;
    activeTab = tabs[next].dataset.tab;
    syncPaymentView();
    tabs[next].focus();
  });
});

mobileQuery.addEventListener("change", syncPaymentView);
syncPaymentView();

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) {
    throw new Error("Copy failed");
  }
}

document.querySelectorAll("[data-copy-note]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await copyText("RDPDock 支持");
      showToast("付款备注已复制");
    } catch {
      showManualCopy("RDPDock 支持");
    }
  });
});

document.querySelector("[data-copy-link]").addEventListener("click", async () => {
  try {
    await copyText(window.location.href);
    showToast("页面链接已复制");
  } catch {
    showManualCopy(window.location.href);
  }
});
