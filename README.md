# MELINA Qwen Chat

Static Windows browser client for MELINA's OpenAI-compatible API.

Open the Apache-served page at `http://127.0.0.1:18081/qwen/`. The existing Apache service serves this frontend and proxies `/v1/` to the native Windows Qwen server at `127.0.0.1:8080`. The page reads `/v1/models` and sends chat turns to `/v1/chat/completions` through that same-origin endpoint.

To connect directly to a different machine, enter its hostname (such as `melina.local`) or IP address and the API port. The browser must be able to reach the endpoint and the server must allow the page's origin. A local Qwen server can also be addressed directly at `127.0.0.1:8080`.

The draggable, resizable chat viewport reuses the shared window model in [Palo Noir](https://github.com/asm128/palonoir): `.sgui-window`, its titlebar controls, and the taskbar restore/minimize behavior.
