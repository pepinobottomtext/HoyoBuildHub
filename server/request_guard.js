/**
 * The API listens on localhost without authentication, so any website open in the user's browser
 * could reach it. Accept only requests addressed to the loopback host (blocks DNS rebinding) and
 * issued by the app's own pages (blocks cross-site requests).
 */
export function isTrustedLocalRequest(req) {
  const host = String(req.headers.host || '').toLowerCase();
  const port = req.socket.localPort;
  // Browsers omit the port from Host and Origin when it is the HTTP default
  const hostNames = ['127.0.0.1', 'localhost'];
  const allowedHosts = hostNames.map((name) => `${name}:${port}`);
  if (port === 80) allowedHosts.push(...hostNames);
  if (!allowedHosts.includes(host)) return false;

  const { origin } = req.headers;
  if (origin !== undefined && origin !== `http://${host}`) return false;

  const fetchSite = req.headers['sec-fetch-site'];
  const isTopLevelNavigation =
    req.method === 'GET' && req.headers['sec-fetch-mode'] === 'navigate' && !req.url.startsWith('/api/');
  return !fetchSite || fetchSite === 'same-origin' || fetchSite === 'none' || isTopLevelNavigation;
}
