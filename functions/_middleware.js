export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);

  // 1. Block link-preview bots (Telegram, WhatsApp, Discord, Slack) so they don't burn the link
  const userAgent = request.headers.get("User-Agent") || "";
  if (/bot|crawl|slurp|spider|WhatsApp|Telegram|Discord|Slack|Twitter|facebook/i.test(userAgent)) {
    return new Response("Preview disabled for one-time link.", { status: 403 });
  }

  // 2. Allow static assets (JS, CSS, images, 3D models, fonts) once the page loads
  const isAsset = /\.(css|js|png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|glb|gltf|json|mp3|wav)$/i.test(url.pathname);
  if (isAsset) {
    return next();
  }

  // 3. Check if the visitor already redeemed a valid session cookie on this browser
  const cookieHeader = request.headers.get("Cookie") || "";
  if (cookieHeader.includes("ssc_access=granted")) {
    return next();
  }

  // 4. Require a ?token= parameter in the URL
  const token = url.searchParams.get("token");
  if (!token) {
    return new Response("Access Denied: A valid one-time invite link is required.", { status: 403 });
  }

  // 5. Verify the token in KV and delete it immediately
  const isValid = await env.LINKS_KV.get(token);
  if (!isValid) {
    return new Response("This invite link has expired or has already been used.", { status: 403 });
  }

  await env.LINKS_KV.delete(token);

  // 6. Serve the site and set a 1-hour session cookie so they can browse all pages
  const response = await next();
  const newResponse = new Response(response.body, response);
  newResponse.headers.append(
    "Set-Cookie",
    "ssc_access=granted; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600"
  );

  return newResponse;
}
