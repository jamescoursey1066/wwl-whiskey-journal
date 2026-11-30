// bottle-image: finds a bottle photo for a whiskey expression via the Brave Search
// image API. Called by portal.html (signed-in tasters only; Supabase verifies the
// JWT) when a My Tastings record has no image from the event list or xRBEU Catalog.
// Needs the secret BRAVE_API_KEY (Supabase dashboard > Edge Functions > Secrets).
// Deploy: deployed from here by Claude via the Supabase MCP (verify_jwt = true).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

type BraveImage = {
  title?: string;
  url?: string;
  thumbnail?: { src?: string; width?: number; height?: number };
  properties?: { url?: string; width?: number; height?: number };
};

// Bottles are tall: prefer portrait results, then anything with a usable thumbnail.
function pick(results: BraveImage[]): BraveImage | null {
  const usable = results.filter((r) => r.thumbnail?.src?.startsWith("https://"));
  const tall = usable.find((r) => {
    const w = r.properties?.width ?? r.thumbnail?.width ?? 0;
    const h = r.properties?.height ?? r.thumbnail?.height ?? 0;
    return w > 0 && h > w * 1.15;
  });
  return tall ?? usable[0] ?? null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  // Only signed-in tasters: the site's public key alone must not spend search credits.
  const auth = req.headers.get("Authorization") ?? "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: who } = await sb.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
  if (!who?.user) return json({ error: "sign in required" }, 401);

  // Tolerate a pasted key with stray spaces, line breaks or quotation marks.
  const key = (Deno.env.get("BRAVE_API_KEY") ?? "").trim().replace(/^["']+|["']+$/g, "").trim();
  if (!key) {
    // Names only (never values), to spot a misnamed secret.
    const near = Object.keys(Deno.env.toObject()).filter((k) => /brave/i.test(k));
    return json({ error: "BRAVE_API_KEY is not set", similar_names: near }, 503);
  }

  let name = "";
  try {
    name = String((await req.json())?.name ?? "").trim().slice(0, 200);
  } catch { /* fall through */ }
  if (!name) return json({ error: "name is required" }, 400);

  const q = `${name} whiskey bottle`;
  const url = "https://api.search.brave.com/res/v1/images/search?count=20&safesearch=strict&q=" +
    encodeURIComponent(q);
  const r = await fetch(url, {
    headers: { "Accept": "application/json", "X-Subscription-Token": key },
  });
  if (!r.ok) {
    let detail = "";
    try { detail = JSON.stringify((await r.json())?.error ?? null); } catch { /* not JSON */ }
    // On a rejected key, describe its shape (never its value) to help spot a bad paste.
    const shape = r.status === 401 || r.status === 422
      ? { length: key.length, starts_with_BSA: key.startsWith("BSA"), inner_space: /\s/.test(key) }
      : undefined;
    return json({ error: `image search failed (${r.status})`, detail, key_shape: shape }, 502);
  }

  const data = await r.json();
  const hit = pick(Array.isArray(data?.results) ? data.results : []);
  if (!hit) return json({ image: null });
  return json({
    // The Brave-hosted thumbnail is the stable link to store; the original can block hotlinking.
    image: hit.thumbnail!.src,
    original: hit.properties?.url ?? null,
    page: hit.url ?? null,
    title: hit.title ?? null,
  });
});
