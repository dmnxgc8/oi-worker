
import { DurableObject } from "cloudflare:workers";

export class EaglerRelay extends DurableObject {
  async fetch(request) {
    if (new URL(request.url).pathname !== "/test") {
      return new Response("Use /test");
    }

    let ws;

    try {
      ws = new WebSocket("ws://15.204.143.131:17748");
    } catch (error) {
      return new Response("Connection error: " + error.message, {
        status: 502
      });
    }

    return await new Promise((resolve) => {
      let finished = false;

      const finish = (message, status) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        try { ws.close(); } catch {}
        resolve(new Response(message, { status }));
      };

      const timer = setTimeout(
        () => finish("TIMEOUT: No WebSocket response from Minehost.", 504),
        8000
      );

      ws.addEventListener("open", () =>
        finish("SUCCESS: Cloudflare connected to Minehost by WebSocket!", 200)
      );

      ws.addEventListener("error", () =>
        finish("FAILED: Cloudflare could not connect to Minehost.", 502)
      );

      ws.addEventListener("close", (event) => {
        finish("CLOSED: Connection closed. Code: " + event.code, 502);
      });
    });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/test") {
      const id = env.EAGLER_RELAY.idFromName("main");
      return env.EAGLER_RELAY.get(id).fetch(request);
    }

    return new Response("OI Worker is online!");
  }
};
