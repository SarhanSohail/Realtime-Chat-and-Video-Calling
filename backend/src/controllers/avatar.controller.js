import User from "../models/User.js";

const DATA_URL_PATTERN = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/;

/**
 * Public (no auth) by design: Stream's servers and any <img> tag need to be
 * able to fetch this without a session cookie. It only ever exposes a
 * profile picture, never anything sensitive.
 */
export async function getAvatarImage(req, res) {
  try {
    const user = await User.findById(req.params.id).select("profilePic");

    if (!user || !user.profilePic) {
      return res.status(404).end();
    }

    const match = user.profilePic.match(DATA_URL_PATTERN);

    if (!match) {
      // Not a base64 upload (e.g. the generated-avatar URL option) — just
      // redirect to the real source instead of proxying it.
      return res.redirect(302, user.profilePic);
    }

    const [, mimeType, base64Data] = match;
    const buffer = Buffer.from(base64Data, "base64");

    res.set("Content-Type", mimeType);
    res.set("Cache-Control", "public, max-age=3600");
    res.send(buffer);
  } catch (error) {
    console.error("Error serving avatar image:", error.message);
    res.status(500).end();
  }
}
