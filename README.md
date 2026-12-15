# MELINA Qwen Chat

Static Windows browser client for MELINA's OpenAI-compatible API.

Open `index.html` in a browser, enter an API host or IP and port, then select **Connect**. The default is `localhost:8080` for a local Qwen server. The page reads `/v1/models` and sends chat turns to `/v1/chat/completions`.

For a different machine, enter its hostname (such as `melina.local`) or IP address. The browser must be able to reach the endpoint and the server must allow the page's origin.

The draggable, resizable chat viewport reuses the shared window model in [Palo Noir](https://github.com/asm128/palonoir): `.sgui-window`, its titlebar controls, and the taskbar restore/minimize behavior.
