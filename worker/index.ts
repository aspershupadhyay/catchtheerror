import { OAuthProvider } from "@cloudflare/workers-oauth-provider";
import { handleApi, json, signedIn, startConsent } from "./studio/api";
import type { Env } from "./studio/env";
import { handleMcp } from "./studio/mcp";
import { serveSite } from "./site";

export { StudioStore } from "./studio/store";

// The Worker in front of catchtheerror.com. Almost every request is a static file and never runs this code
// (wrangler.jsonc, assets.run_worker_first lists the exceptions). What does run:
// - /admin/api/*        the studio's API (worker/studio/api.ts)
// - /admin/mcp          the MCP server for Claude, behind OAuth (worker/studio/mcp.ts)
// - /admin/oauth/*      OAuth: authorize (a signed-in person approves), token and client registration
// - /.well-known/oauth-* discovery documents for MCP clients
// - Next.js data files (__next.*, or any path with a "$")  see worker/site.ts

const site = {
  async fetch(req: Request, env: Env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/admin/api/")) return handleApi(req, env);
    if (url.pathname === "/admin/oauth/authorize") return authorize(req, env, url);
    if (url.pathname.startsWith("/admin/oauth/") || url.pathname.startsWith("/admin/mcp")) return json({ error: "Not found." }, 404);
    return serveSite(req, env);
  },
};

/** The OAuth authorize step: a person signed in to the studio (with two-factor) approves the client. */
async function authorize(req: Request, env: Env, url: URL) {
  if (req.method !== "GET") return json({ error: "Method not allowed." }, 405);
  const me = await signedIn(req, env);
  if (!me) return Response.redirect(`${url.origin}/admin/sign-in?next=${encodeURIComponent(url.pathname + url.search)}`, 302);
  try {
    return await startConsent(env, req, me);
  } catch (e) {
    console.error("authorize", e);
    return Response.redirect(`${url.origin}/admin/connect#error`, 302);
  }
}

// Built on the first request, because the MCP resource's address comes from config (SITE_ORIGIN): the live site,
// or localhost in development.
let provider: OAuthProvider<Env> | null = null;
const make = (origin: string) =>
  new OAuthProvider<Env>({
    apiRoute: "/admin/mcp",
    apiHandler: {
      fetch: (req: Request, env: Env, ctx: ExecutionContext & { props?: { userId?: string } }) => handleMcp(req, env, ctx.props ?? {}),
    } as never,
    defaultHandler: site as never,
    authorizeEndpoint: "/admin/oauth/authorize",
    tokenEndpoint: "/admin/oauth/token",
    clientRegistrationEndpoint: "/admin/oauth/register",
    scopesSupported: ["studio"],
    resourceMetadata: { resource: `${origin}/admin/mcp`, authorization_servers: [origin], scopes_supported: ["studio"], resource_name: "Catch the Error Studio" },
    accessTokenTTL: 3600,
    refreshTokenTTL: 30 * 24 * 3600,
  });

export default {
  fetch(req: Request, env: Env, ctx: ExecutionContext) {
    provider ??= make(env.SITE_ORIGIN);
    return provider.fetch(req, env, ctx);
  },
} satisfies ExportedHandler<Env>;
