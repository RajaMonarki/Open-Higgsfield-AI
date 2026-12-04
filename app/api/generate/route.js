import { requireOwner } from "@/lib/ownerAuth";
import { t2iModels, t2vModels, i2iModels, i2vModels, v2vModels, lipsyncModels } from "@/packages/studio/src/models.js";

// Only muapi endpoints that the studio's own model list uses can be called.
const ALLOWED_ENDPOINTS = new Set(
  [t2iModels, t2vModels, i2iModels, i2vModels, v2vModels, lipsyncModels]
    .flat()
    .map((m) => m.endpoint || m.id)
    .filter(Boolean)
);

export async function POST(req) {
  const denied = requireOwner(req);
  if (denied) return denied;

  try {
    const body = await req.json();
    const apiKey = process.env.MUAPI_API_KEY;

    if (!apiKey) {
      return Response.json({ error: "Missing MUAPI_API_KEY" }, { status: 500 });
    }

    const endpoint = String(body?.endpoint || "").trim();
    if (!endpoint) {
      return Response.json({ error: "Missing endpoint" }, { status: 400 });
    }

    if (!ALLOWED_ENDPOINTS.has(endpoint)) {
      return Response.json({ error: "Endpoint not allowed" }, { status: 400 });
    }

    const payload = body?.payload && typeof body.payload === "object" ? body.payload : {};

    const res = await fetch(`https://api.muapi.ai/api/v1/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    return Response.json(data, { status: res.status });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
