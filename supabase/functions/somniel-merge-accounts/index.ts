// Somniel Identity account merge.
//
// The caller proves ownership of BOTH accounts with live sessions:
//   Authorization: Bearer <duplicate account access token>
//   body: { "keeper_access_token": "<keeper account access token>" }
// Both tokens are verified against the Auth API, then the duplicate account
// is merged into the keeper by public.somniel_merge_accounts (service role
// only) and deleted. Keeper data wins conflicts.
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
  Deno.env.get("SUPABASE_SECRET_KEY")!;

const ALLOWED_ORIGINS = new Set([
  "https://marcusdhaynes.github.io",
  "https://somniel.com",
  "https://www.somniel.com",
]);

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Vary": "Origin",
  };
  if (ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function json(req: Request, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(req) },
  });
}

async function verifiedUserId(token: string): Promise<string | null> {
  if (!token || token.length > 4096) return null;
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const user = await res.json().catch(() => null);
  return typeof user?.id === "string" && user.is_anonymous !== true
    ? user.id
    : null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(req) });
  }
  if (req.method !== "POST") {
    return json(req, 405, { error: "method_not_allowed" });
  }

  const duplicateToken = (req.headers.get("authorization") ?? "")
    .replace(/^Bearer\s+/i, "");
  const body = await req.json().catch(() => null);
  const keeperToken = typeof body?.keeper_access_token === "string"
    ? body.keeper_access_token
    : "";

  const [duplicateId, keeperId] = await Promise.all([
    verifiedUserId(duplicateToken),
    verifiedUserId(keeperToken),
  ]);
  if (!duplicateId || !keeperId) {
    return json(req, 401, { error: "both_accounts_must_be_signed_in" });
  }
  if (duplicateId === keeperId) {
    return json(req, 400, { error: "same_account" });
  }

  const rpc = await fetch(
    `${SUPABASE_URL}/rest/v1/rpc/somniel_merge_accounts`,
    {
      method: "POST",
      headers: {
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ keeper_id: keeperId, duplicate_id: duplicateId }),
    },
  );
  const result = await rpc.json().catch(() => null);
  if (!rpc.ok) {
    return json(req, 500, {
      error: "merge_failed",
      detail: typeof result?.message === "string" ? result.message : undefined,
    });
  }
  return json(req, 200, { ok: true, summary: result });
});
