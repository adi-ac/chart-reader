// The live read (docs/decisions/reading.md, "The read is real"; src/lib/read/live/handler.ts).
// POST one image as multipart form data (field "image"); GET says whether real reads are on.
// Real reads are on only when the key and the store are both set in the environment; with
// either missing, POST answers "off" and the paste screen reads as it did before.
import { messagesApi } from "@/lib/read/api";
import { LIVE_KEY_ENV_VAR, createAnthropicClient } from "@/lib/read/client";
import { type Live, handleRead, readStatus } from "@/lib/read/live/handler";
import { storeConfig, upstashStore } from "@/lib/read/live/store";
import { connection } from "next/server";

// Node, the default runtime (node:crypto, Buffer); this project's cacheComponents doesn't allow
// the runtime or dynamic segment settings.
// A read is two calls of about 2,000 and 4,000 output tokens, and a read that breaks the contract
// is made again: minutes, not seconds. 300 s is the most Vercel's Hobby plan allows a function
// (the default too, with Fluid compute); the read itself stops at 280 s (READ_TIMEOUT_MS).
export const maxDuration = 300;

function live(): Live | null {
  const store = storeConfig(process.env);
  if (!process.env[LIVE_KEY_ENV_VAR] || !store) return null;
  return {
    api: messagesApi(createAnthropicClient(LIVE_KEY_ENV_VAR)),
    store: upstashStore(store),
    // The visitor's address is hashed with its own secret if one is set, else the store's token,
    // which is already a server-only secret.
    secret: process.env.CHARTREADER_VISITOR_SECRET ?? store.token,
  };
}

export async function GET() {
  // Answered per request, never prerendered: the environment can change between deployments.
  await connection();
  return Response.json(readStatus(live()), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ ok: false, code: "invalid", problem: "one_image" }, { status: 400 });
  }
  const { status, body } = await handleRead({ form, headers: request.headers, live: live(), signal: request.signal });
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
