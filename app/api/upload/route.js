import { requireOwner } from "@/lib/ownerAuth";

// Vercel Functions accept request bodies up to 4.5 MB by default.
const MAX_UPLOAD_BYTES = 4.5 * 1024 * 1024;
export async function POST(req) {
  const denied = requireOwner(req);
  if (denied) return denied;

  try {
    const apiKey = process.env.MUAPI_API_KEY;

    if (!apiKey) {
      return Response.json({ error: "Missing MUAPI_API_KEY" }, { status: 500 });
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return Response.json({ error: "Missing file" }, { status: 400 });
    }

    const type = String(file.type || "");
    if (!/^(image|video|audio)\//.test(type)) {
      return Response.json({ error: "Only image, video or audio files are allowed" }, { status: 415 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return Response.json({ error: "File is too large" }, { status: 413 });
    }

    const forwardForm = new FormData();
    forwardForm.append("file", file);

    const res = await fetch("https://api.muapi.ai/api/v1/upload_file", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
      },
      body: forwardForm,
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));
    return Response.json(data, { status: res.status });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
