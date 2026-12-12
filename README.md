# LILOX V4 — Vercel + TikWM API

## What this build does
- Includes selectable Blue, Violet, Cyan, Crimson and Amber themes, with animated network background.
- Shows the access-key placeholder as `XXXX-XXXX-XXXX-XXXX` (the actual private key is configured server-side).
- Uses the TikWM profile endpoint: `GET https://api.tikwmapi.com/user/info`
- Sends the username as the `unique_id` query parameter.
- Sends the TikWM API key in the `x-tikwmapi-key` request header.
- Displays real profile avatar, username, nickname, verified status, followers, following, likes and video count from the provider response.
- Validates the LILOX access key in a Vercel serverless function (not in browser JavaScript).
- Keeps both secrets in Vercel Environment Variables.

## Deploy to Vercel
1. Upload this project folder to a private GitHub repository, or import it into Vercel.
2. In Vercel: Project → Settings → Environment Variables, add:
   - `TIKWM_API_KEY` = a newly generated TikWM API key
   - `LILOX_ACCESS_KEY` = the exact private LILOX key you want to accept (for example, a key in the requested `TADS-PRIN-XXXX-XXXX` format)
3. Apply variables to Production (and Preview if needed).
4. Redeploy after adding/changing environment variables.

Do not paste API keys into `index.html`, GitHub, chat, or browser-side JavaScript.
The API keys previously shared in chat should be revoked and replaced before deployment.

## API routes
- `POST /api/unlock` — checks the LILOX access key against `LILOX_ACCESS_KEY`.
- `GET /api/profile?username=tiktok` — calls TikWM `/user/info?unique_id=tiktok`.

## TikWM API contract used
- Base URL: `https://api.tikwmapi.com`
- Profile route: `GET /user/info`
- Query: `unique_id` (or `user_id`)
- Auth header: `x-tikwmapi-key`
- Success response: `code: 0`, with `data.user` and `data.stats`.

Official docs: https://tikwmapi.com/docs.html

## Notes
- The public profile lookup is subject to TikWM plan quotas and rate limits. HTTP 429 is surfaced as a helpful message.
- Profile data can be unavailable for deleted, private, restricted, or unresolvable accounts.
- The site only displays public profile information. It does not log in to TikTok, collect passwords/OTPs, ban accounts, reduce reach, or delete posts.
- The request workflow prepares support information; it does not submit actions to TikTok or guarantee an outcome.

## V4 UI changes
- Request labels: Fake Link send review, Reach down restricted, Post removed.
- Theme selector is in the top header and remembers the selection on the same browser.
- Added ambient background sweep and panel light sweep animations.


## V5 interface updates
- Removed the in-site colour/theme selector; the interface stays in its fixed cyber-blue palette.
- Replaced the lookup description with “Enter a TikTok username to request Banned Information.”
- Provider branding is not displayed in the website interface; provider configuration remains server-side.
- Added animated system status, hover lift/glow, button light sweep, panel glint, and profile-avatar reveal effects.


## V5.1 loading fix
The initial LILOX splash screen now has an independent 2.6-second failsafe and a secondary 2.8-second app timer. It fades out quickly so it cannot keep the website blocked while other scripts initialize.


## V5.2 access-key fix

1. In Vercel, open Project → Settings → Environment Variables.
2. Add or replace `LILOX_ACCESS_KEY` with this new key:

   Use the private key supplied separately in the ChatGPT reply.

3. Select Production (and Preview if needed), save, then Redeploy.
4. Enter the exact key above in the LILOX access screen.

The browser does not contain the secret. The `/api/unlock` function checks it on the server. The key comparison ignores letter case and surrounding spaces. If the environment variable is missing, the website now displays a setup-specific error rather than a generic invalid-key message.

Do not put the TikWM API key in the website HTML or send it to anyone.
