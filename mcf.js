"use strict";

const hostInput = document.getElementById("api-host");
const portInput = document.getElementById("api-port");
const connectionStatus = document.getElementById("connection-status");
const modelLabel = document.getElementById("model-label");
const connectButton = document.getElementById("connect-button");
const clearButton = document.getElementById("clear-button");
const messagesElement = document.getElementById("messages");
const welcomeMessage = document.getElementById("welcome-message");
const messageTemplate = document.getElementById("message-template");
const chatForm = document.getElementById("chat-form");
const promptInput = document.getElementById("prompt");
const sendButton = document.getElementById("send-button");
const conversation = [];
let modelId = "";
let sending = false;

const updateSendButton = () => {
  sendButton.disabled = sending || !modelId || !promptInput.value.trim();
};

const appendMessage = (role, content) => {
  welcomeMessage.hidden = true;
  const message = messageTemplate.content.firstElementChild.cloneNode(true);
  message.dataset.role = role;
  message.querySelector(".message-role").textContent = "user" === role ? "You" : "Qwen";
  message.querySelector(".message-content").textContent = content;
  messagesElement.append(message);
  messagesElement.scrollTop = messagesElement.scrollHeight;
  return message.querySelector(".message-content");
};

const endpointChanged = () => {
  modelId = "";
  modelLabel.textContent = "Qwen model not loaded";
  connectionStatus.textContent = "Not connected to this host";
  connectionStatus.className = "";
  updateSendButton();
};

hostInput.addEventListener("input", endpointChanged);
portInput.addEventListener("input", endpointChanged);

connectButton.addEventListener("click", async () => {
  const host = hostInput.value.trim();
  const port = portInput.value.trim();
  if(!host || !port || !portInput.checkValidity()) {
    connectionStatus.textContent = "Enter an API host or IP and a valid port";
    connectionStatus.className = "is-error";
    return;
  }
  const server = "http://" + host + ":" + port;

  modelId = "";
  connectButton.disabled = true;
  updateSendButton();
  connectionStatus.textContent = "Connecting to Qwen…";
  connectionStatus.className = "";
  modelLabel.textContent = "Loading model list…";

  try {
    const response = await fetch(server + "/v1/models");
    if(!response.ok) throw new Error("Model list request failed (HTTP " + response.status + ")");
    const data = await response.json();
    if(!Array.isArray(data.data) || !data.data.length || !data.data[0].id)
      throw new Error("The API returned no model ID");
    modelId = data.data[0].id;
    modelLabel.textContent = modelId;
    connectionStatus.textContent = "Connected to Qwen API";
    connectionStatus.className = "is-connected";
  } catch(error) {
    modelLabel.textContent = "Qwen model not loaded";
    connectionStatus.textContent = error.message + ". Check the host, port, network, and API CORS settings.";
    connectionStatus.className = "is-error";
  } finally {
    connectButton.disabled = false;
    updateSendButton();
  }
});

clearButton.addEventListener("click", () => {
  conversation.splice(0, conversation.length);
  messagesElement.querySelectorAll(".chat-message").forEach(message => message.remove());
  welcomeMessage.hidden = false;
  promptInput.value = "";
  updateSendButton();
  promptInput.focus();
});

promptInput.addEventListener("input", updateSendButton);

chatForm.addEventListener("submit", async event => {
  event.preventDefault();
  const content = promptInput.value.trim();
  if(sending || !modelId || !content) return;

  promptInput.value = "";
  conversation.push({ role: "user", content });
  appendMessage("user", content);
  const answer = appendMessage("assistant", "Qwen is thinking…");
  sending = true;
  updateSendButton();
  connectionStatus.textContent = "Waiting for Qwen…";
  connectionStatus.className = "";

  try {
    const server = "http://" + hostInput.value.trim() + ":" + portInput.value.trim();
    const response = await fetch(server + "/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: modelId, messages: conversation, stream: false })
    });
    if(!response.ok) throw new Error("Chat request failed (HTTP " + response.status + "): " + await response.text());
    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content;
    if("string" !== typeof reply) throw new Error("The API response contains no assistant message");
    conversation.push({ role: "assistant", content: reply });
    answer.textContent = reply;
    connectionStatus.textContent = "Connected to Qwen API";
    connectionStatus.className = "is-connected";
  } catch(error) {
    answer.textContent = error.message;
    answer.closest(".chat-message").classList.add("is-error");
    connectionStatus.textContent = "Chat request failed";
    connectionStatus.className = "is-error";
  } finally {
    sending = false;
    updateSendButton();
    promptInput.focus();
  }
});

const desktop = document.querySelector(".sgui-workspace");
const viewportNodes = new Map([...document.querySelectorAll(".sgui-window")].map(node => [node.dataset.windowId, node]));
let viewportZ = 20;

const updateViewportBar = () => {
  document.querySelectorAll("[data-taskbar-window]").forEach(button => {
    const viewport = viewportNodes.get(button.dataset.taskbarWindow);
    button.classList.toggle("is-active", viewport?.classList.contains("is-active"));
    button.classList.toggle("is-minimized", viewport?.classList.contains("is-minimized"));
    button.classList.toggle("is-closed", viewport?.classList.contains("is-closed"));
  });
};

const activateViewport = viewport => {
  if(!viewport || viewport.classList.contains("is-closed")) return;
  document.querySelectorAll(".sgui-window.is-active").forEach(node => node.classList.remove("is-active"));
  viewport.classList.add("is-active");
  viewport.style.zIndex = String(++viewportZ);
  updateViewportBar();
};

const setViewportMaximized = (viewport, maximized) => {
  viewport.classList.remove("is-minimized", "is-closed");
  viewport.classList.toggle("is-maximized", maximized);
  if(!maximized)
    ["left", "top", "right", "bottom", "width", "height"].forEach(property => viewport.style.removeProperty(property));
  const button = viewport.querySelector('[data-window-command="maximize"]');
  button.textContent = maximized ? "❐" : "□";
  button.title = (maximized ? "Restore " : "Maximize ") + viewport.dataset.windowTitle;
  button.setAttribute("aria-label", button.title);
  activateViewport(viewport);
};

viewportNodes.forEach(viewport => {
  const titlebar = viewport.querySelector(".window-titlebar");

  viewport.addEventListener("pointerdown", event => {
    activateViewport(viewport);
    if(0 === event.button) document.body.classList.add("viewport-pointer-down");
  });

  titlebar.addEventListener("dblclick", event => {
    if(event.target.closest("button")) return;
    setViewportMaximized(viewport, !viewport.classList.contains("is-maximized"));
  });

  titlebar.addEventListener("pointerdown", event => {
    if(0 !== event.button || event.target.closest("button") || viewport.classList.contains("is-maximized")) return;
    activateViewport(viewport);
    const desktopBounds = desktop.getBoundingClientRect();
    const viewportBounds = viewport.getBoundingClientRect();
    const start = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      left: viewportBounds.left - desktopBounds.left,
      top: viewportBounds.top - desktopBounds.top
    };

    viewport.style.width = Math.round(viewportBounds.width) + "px";
    viewport.style.height = Math.round(viewportBounds.height) + "px";
    viewport.style.right = "auto";
    viewport.style.bottom = "auto";
    titlebar.setPointerCapture(event.pointerId);
    const move = moveEvent => {
      const minimumVisible = Math.min(140, viewportBounds.width);
      const left = Math.max(-viewportBounds.width + minimumVisible, Math.min(desktop.clientWidth - minimumVisible, start.left + moveEvent.clientX - start.pointerX));
      const top = Math.max(0, Math.min(desktop.clientHeight - titlebar.offsetHeight, start.top + moveEvent.clientY - start.pointerY));
      viewport.style.left = Math.round(left) + "px";
      viewport.style.top = Math.round(top) + "px";
    };
    const finish = finishEvent => {
      titlebar.removeEventListener("pointermove", move);
      titlebar.removeEventListener("pointerup", finish);
      titlebar.removeEventListener("pointercancel", finish);
      if(titlebar.hasPointerCapture(finishEvent.pointerId)) titlebar.releasePointerCapture(finishEvent.pointerId);
    };
    titlebar.addEventListener("pointermove", move);
    titlebar.addEventListener("pointerup", finish);
    titlebar.addEventListener("pointercancel", finish);
    event.preventDefault();
  });

  viewport.querySelectorAll("[data-window-command]").forEach(button => {
    button.addEventListener("click", () => {
      const command = button.dataset.windowCommand;
      if("maximize" === command) {
        setViewportMaximized(viewport, !viewport.classList.contains("is-maximized"));
        return;
      }
      if("minimize" === command) {
        viewport.classList.remove("is-maximized");
        viewport.classList.toggle("is-minimized");
        activateViewport(viewport);
        updateViewportBar();
        return;
      }
      viewport.classList.add("is-closed");
      viewport.classList.remove("is-active", "is-minimized", "is-maximized");
      updateViewportBar();
    });
  });
});

document.querySelectorAll("[data-taskbar-window]").forEach(button => {
  button.addEventListener("click", () => {
    const viewport = viewportNodes.get(button.dataset.taskbarWindow);
    if(viewport.classList.contains("is-closed") || viewport.classList.contains("is-minimized")) {
      viewport.classList.remove("is-closed", "is-minimized");
      activateViewport(viewport);
      return;
    }
    if(viewport.classList.contains("is-active")) {
      viewport.classList.add("is-minimized");
      viewport.classList.remove("is-maximized", "is-active");
      updateViewportBar();
      return;
    }
    activateViewport(viewport);
  });
});

activateViewport(viewportNodes.get("chat"));
updateViewportBar();
updateSendButton();
connectButton.click();
