import type { OAuthHelpers } from "@cloudflare/workers-oauth-provider";
import type { StudioStore } from "./store";

// What the Worker is given. Bindings and plain settings are in wrangler.jsonc; secrets are set with
// `npx wrangler secret put NAME` and never live in the repository.
export type Env = {
  ASSETS: Fetcher;
  STUDIO: DurableObjectNamespace<StudioStore>;
  OAUTH_KV: KVNamespace;
  OAUTH_PROVIDER: OAuthHelpers;
  /** the site's address, https://catchtheerror.com (http://localhost:8787 in development) */
  SITE_ORIGIN: string;
  /** "owner/name" of the repository the studio commits to */
  GITHUB_REPO: string;
  /** SHA-256 (hex) of the one-time code that creates the first owner; useless once an owner exists */
  SETUP_CODE_HASH?: string;
  /** "Name <address>" the studio's emails come from */
  MAIL_FROM?: string;
  /** set to "1" only in local development: email links are returned in the API response instead of sent */
  DEV_MAIL?: string;
  // secrets
  /** a fine-grained token for GITHUB_REPO: Contents read and write, Pull requests read and write */
  GITHUB_TOKEN?: string;
  /** Resend (resend.com) API key, for sign-in emails */
  RESEND_API_KEY?: string;
};

export const store = (env: Env) => env.STUDIO.get(env.STUDIO.idFromName("studio"));
