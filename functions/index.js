// JUNGLE PARK: phone sign-in for Ethiopian numbers (+251) through AfroMessage.
// The app asks this function to text a code (AfroMessage /challenge), then sends back what the person typed.
// If AfroMessage confirms it (/verify), this function signs them in to Firebase with a custom token for the
// account that owns that phone number (made on first sign-in), so it's the same account as any other phone login.
//
// Settings (set when deploying):
//   AFRO_TOKEN  (secret)    AfroMessage API token, from the AfroMessage dashboard
//   AFRO_FROM   (optional)  AfroMessage identifier ID
//   AFRO_SENDER (optional)  approved sender name; leave empty to use AfroMessage's default
const functions = require("@google-cloud/functions-framework");
const admin = require("firebase-admin");
const crypto = require("crypto");

admin.initializeApp();
const db = admin.firestore();
const API = "https://api.afromessage.com/api";
const ORIGINS = [/^https:\/\/(www\.)?thejunglepark\.com$/, /^http:\/\/localhost(:\d+)?$/, /^http:\/\/127\.0\.0\.1(:\d+)?$/];
const ET = /^\+251[79]\d{8}$/;
const TTL = 300;           // a code works for 5 minutes
const MAX_TRIES = 5;       // wrong codes before a new one is needed
const GAP = 30;            // seconds between codes to the same number
const PER_HOUR_PHONE = 5;  // codes per number per hour
const PER_HOUR_IP = 15;    // codes per connection per hour

const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex").slice(0, 32);
const now = () => Date.now();
const bad = (res, http, err, msg) => res.status(http).json({ ok: false, err, msg });

async function afro(path, params) {
  const url = new URL(API + path);
  for (const [k, v] of Object.entries(params)) v !== undefined && v !== "" && url.searchParams.set(k, String(v));
  const r = await fetch(url, { headers: { Authorization: "Bearer " + (process.env.AFRO_TOKEN || "").trim() } });
  let j = null;
  try { j = await r.json(); } catch {}
  return j || { acknowledge: "error", response: { errors: ["HTTP " + r.status] } };
}

/** Counts a send against a limit; throws {err,msg} when it's over. */
async function limit(id, max, gap) {
  const ref = db.doc(`afro_limits/${id}`);
  await db.runTransaction(async (tx) => {
    const d = (await tx.get(ref)).data() || {};
    const hour = now() - 36e5, list = (d.at || []).filter((t) => t > hour);
    if (gap && list.length && now() - list[list.length - 1] < gap * 1e3) throw { http: 429, err: "too-soon", msg: `Wait ${gap} seconds before asking for another code.` };
    if (list.length >= max) throw { http: 429, err: "too-many", msg: "Too many codes were asked for. Wait an hour, then try again." };
    list.push(now());
    tx.set(ref, { at: list, exp: new Date(now() + 2 * 36e5) });
  });
}

functions.http("afroOtp", async (req, res) => {
  const origin = req.get("origin") || "";
  if (ORIGINS.some((re) => re.test(origin))) res.set("Access-Control-Allow-Origin", origin), res.set("Vary", "Origin");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS"), res.set("Access-Control-Allow-Headers", "Content-Type"), res.set("Access-Control-Max-Age", "3600");
  if (req.method === "OPTIONS") return res.status(204).send("");
  if (req.method !== "POST") return bad(res, 405, "method", "Use POST.");
  if (!ORIGINS.some((re) => re.test(origin))) return bad(res, 403, "origin", "Not allowed from this site.");
  if (!process.env.AFRO_TOKEN) return bad(res, 500, "setup", "SMS sign-in isn't set up yet.");

  const b = req.body || {}, phone = String(b.phone || "").replace(/[^\d+]/g, "");
  if (!ET.test(phone)) return bad(res, 400, "phone", "Enter an Ethiopian mobile number, like 9XX XXX XXX.");
  const sess = db.doc(`afro_sessions/${sha(phone)}`);

  try {
    if (b.op === "send") {
      const ip = String(req.get("x-forwarded-for") || req.ip || "").split(",")[0].trim();
      await limit("p_" + sha(phone), PER_HOUR_PHONE, GAP);
      ip && await limit("i_" + sha(ip), PER_HOUR_IP, 0);
      const j = await afro("/challenge", {
        from: process.env.AFRO_FROM, sender: process.env.AFRO_SENDER, to: phone,
        len: 6, t: 0, ttl: TTL, pr: "Your JUNGLE PARK code is", sb: 1, ps: "It expires in 5 minutes.", sa: 1
      });
      if (j.acknowledge !== "success" || !j.response || !j.response.verificationId) {
        console.error("challenge failed", JSON.stringify(j));
        return bad(res, 502, "send", "We couldn't send the code. Try again in a minute.");
      }
      // the code AfroMessage returns is never stored or sent back; only the verification id is kept
      await sess.set({ vc: j.response.verificationId, at: now(), tries: 0, exp: new Date(now() + TTL * 1e3) });
      return res.json({ ok: true, ttl: TTL });
    }

    if (b.op === "verify") {
      const code = String(b.code || "").replace(/\D/g, "");
      if (code.length !== 6) return bad(res, 400, "code", "Enter the 6-digit code from the SMS.");
      const s = (await sess.get()).data();
      if (!s || now() - s.at > TTL * 1e3) return bad(res, 400, "expired", "That code has expired. Send a new one.");
      if (s.tries >= MAX_TRIES) return bad(res, 429, "tries", "Too many wrong codes. Send a new one.");
      await sess.update({ tries: admin.firestore.FieldValue.increment(1) });
      const j = await afro("/verify", { to: phone, vc: s.vc, code });
      if (j.acknowledge !== "success") return bad(res, 400, "wrong", "That code is not right. Check the SMS and try again.");
      await sess.delete();
      let user;
      try { user = await admin.auth().getUserByPhoneNumber(phone); }
      catch (e) {
        if (e.code !== "auth/user-not-found") throw e;
        user = await admin.auth().createUser({ phoneNumber: phone });
      }
      if (user.disabled) return bad(res, 403, "disabled", "This account has been turned off. Contact support.");
      const token = await admin.auth().createCustomToken(user.uid, { via: "afromessage" });
      return res.json({ ok: true, token });
    }
    return bad(res, 400, "op", "Unknown request.");
  } catch (e) {
    if (e && e.http) return bad(res, e.http, e.err, e.msg);
    console.error(e);
    return bad(res, 500, "server", "Something went wrong. Try again in a minute.");
  }
});
