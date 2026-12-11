// GET /api/tweet
// Returns the latest original post from @enescreates if it is under an hour old:
// { tweet: { id, text, url, at } }  or  { tweet: null }
//
// Needs an X API bearer token in the Vercel env var X_BEARER_TOKEN
// (developer.x.com → your app → Keys and tokens → Bearer token).
// X_USER_ID is optional; set it to skip one lookup call on cold starts.
// Without a token it answers { tweet: null } and the site shows nothing.
//
// The answer is cached at Vercel's edge for 5 minutes, so X is asked at most
// about 12 times an hour, and only while people are visiting.

const HANDLE = "enescreates";
const FRESH_MS = 60 * 60 * 1000;
let userId = process.env.X_USER_ID || "";

async function x(path, token) {
  const r = await fetch(`https://api.x.com/2${path}`, { headers: { authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(`X ${r.status}`);
  return r.json();
}

// X returns links as t.co; drop a trailing media link and swap the rest for the real URLs.
function clean(t) {
  let text = t.text;
  for (const u of t.entities?.urls || []) {
    text = text.replace(u.url, u.media_key || /\/(photo|video)\/\d+$/.test(u.expanded_url || "") ? "" : (u.display_url || u.expanded_url || u.url));
  }
  return text.replace(/\s+/g, " ").trim();
}

async function handler(req, res) {
  const token = process.env.X_BEARER_TOKEN;
  let tweet = null;
  if (token) {
    try {
      if (!userId) userId = (await x(`/users/by/username/${HANDLE}`, token)).data.id;
      const out = await x(`/users/${userId}/tweets?max_results=5&exclude=replies,retweets&tweet.fields=created_at,entities`, token);
      const t = out.data?.[0];
      if (t && Date.now() - Date.parse(t.created_at) < FRESH_MS) {
        tweet = { id: t.id, text: clean(t), url: `https://x.com/${HANDLE}/status/${t.id}`, at: t.created_at };
      }
    } catch (err) {
      res.setHeader("cache-control", "s-maxage=60");
      return res.status(200).json({ tweet: null, error: String(err.message || err) });
    }
  }
  res.setHeader("cache-control", "public, s-maxage=300, stale-while-revalidate=60");
  res.status(200).json({ tweet });
}

module.exports = handler;
