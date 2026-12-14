# MELINA Qwen Chat

Static Windows browser client for MELINA's OpenAI-compatible API.

Open `index.html` in a browser, set the API base URL, and select **Connect**. The page reads `/v1/models` and sends chat turns to `/v1/chat/completions`.

The default API base URL is `http://192.168.1.5:8080`; change it if MELINA's current LAN address differs. The browser must be able to reach the endpoint and the server must allow the page's origin.

The draggable, resizable chat viewport reuses the shared window model in [Palo Noir](https://github.com/asm128/palonoir): `.sgui-window`, its titlebar controls, and the taskbar restore/minimize behavior.
