// روابط مؤقتة لرفع صور منصة العروة وفيديوهاتها وتنزيلها، بعد التحقق من مفتاح الجهاز.
import { createClient } from "jsr:@supabase/supabase-js@2";
const H = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: H });
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: H });
  try {
    const { token, op, k, size } = await req.json();
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const st = sb.storage.from("urwah-media");
    let real = Number(size) || 0;
    // عند التأكيد يُقرأ الحجم الحقيقي من المخزن، لا ما يذكره الجهاز
    const auth = await sb.rpc("urwah_file", { p_token: token, p_op: op === "done" ? "put" : op, p_k: k, p_size: op === "get" ? null : real });
    if (auth.error) return out({ error: "server" }, 500);
    if (!auth.data?.ok) return out(auth.data);
    if (op === "get") {
      const r = await st.createSignedUrl(k, 600);
      return r.error ? out({ error: "none" }) : out({ url: r.data.signedUrl });
    }
    if (op === "put") {
      const r = await st.createSignedUploadUrl(k, { upsert: true });
      return r.error ? out({ error: "server" }, 500) : out({ url: r.data.signedUrl });
    }
    if (op === "done") {
      const i = await st.info(k);
      real = Number((i.data as { size?: number } | null)?.size) || 0;
      if (i.error || !real) return out({ error: "none" });
      const r = await sb.rpc("urwah_file", { p_token: token, p_op: "done", p_k: k, p_size: real });
      return r.error ? out({ error: "server" }, 500) : out(r.data);
    }
    return out({ error: "op" }, 400);
  } catch (_) {
    return out({ error: "bad" }, 400);
  }
});
