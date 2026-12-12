export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed." });
  }

  const expected = process.env.LILOX_ACCESS_KEY;
  if (!expected) {
    return res.status(503).json({ ok: false, error: "Access validation is not configured." });
  }

  const key = typeof req.body?.key === "string" ? req.body.key.trim() : "";
  if (!key || key !== expected) {
    return res.status(401).json({ ok: false, error: "Invalid access key." });
  }

  return res.status(200).json({ ok: true });
}
