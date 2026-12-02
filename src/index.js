import { DurableObject } from "cloudflare:workers";

export class EaglerRelay extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
  }

  async fetch(request) {
    return new Response("EaglerRelay is registered!");
  }
}

export default {
  async fetch(request, env) {
    return new Response("OI Worker is online!");
  }
};
