import { requireOwner } from "@/lib/ownerAuth";
export async function GET(request, { params }) {
  const denied = requireOwner(request);
  if (denied) return denied;

  try {
    const apiKey = process.env.MUAPI_API_KEY;

    if (!apiKey) {
      return Response.json({ error: 'Missing API key' }, { status: 500 });
    }

    const { id } = await params;
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(String(id || ''))) {
      return Response.json({ error: 'Invalid job id' }, { status: 400 });
    }

    const res = await fetch(`https://api.muapi.ai/api/v1/predictions/${id}/result`, {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      cache: 'no-store',
    });

    const data = await res.json();
    return Response.json(data, { status: res.status });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}