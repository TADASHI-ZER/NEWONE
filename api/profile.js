export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.TIKWM_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "TikWM API is not configured on the server." });
  }

  const raw = typeof req.query.username === "string" ? req.query.username : "";
  const username = raw.trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9._]{2,24}$/.test(username)) {
    return res.status(400).json({ error: "Enter a valid TikTok username." });
  }

  const url = new URL("https://api.tikwmapi.com/user/info");
  url.searchParams.set("unique_id", username);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const upstream = await fetch(url, {
      method: "GET",
      headers: {
        "x-tikwmapi-key": apiKey,
        "Accept": "application/json"
      },
      signal: controller.signal
    });

    const body = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : 502;
      return res.status(status).json({
        error: upstream.status === 429
          ? "TikWM rate limit or plan quota reached. Try again later."
          : "TikWM profile service returned an error."
      });
    }

    if (!body || body.code !== 0 || !body.data?.user) {
      return res.status(404).json({
        error: body?.msg || "TikTok profile was not found."
      });
    }

    const user = body.data.user;
    const stats = body.data.stats || {};

    // Return only the public profile fields needed by the LILOX UI.
    return res.status(200).json({
      user: {
        id: user.id ?? null,
        uniqueId: user.uniqueId ?? username,
        nickname: user.nickname ?? "",
        avatarThumb: user.avatarThumb ?? "",
        avatarMedium: user.avatarMedium ?? "",
        avatarLarger: user.avatarLarger ?? "",
        signature: user.signature ?? "",
        verified: Boolean(user.verified),
        privateAccount: Boolean(user.privateAccount),
        secUid: user.secUid ?? null,
        bioLink: user.bioLink?.link ?? null
      },
      stats: {
        followingCount: stats.followingCount ?? null,
        followerCount: stats.followerCount ?? null,
        heartCount: stats.heartCount ?? stats.heart ?? null,
        videoCount: stats.videoCount ?? null
      }
    });
  } catch (error) {
    if (error.name === "AbortError") {
      return res.status(504).json({ error: "TikWM request timed out. Try again." });
    }
    return res.status(502).json({ error: "Could not reach TikWM profile service." });
  } finally {
    clearTimeout(timeout);
  }
}
