/**
 * Publisher image addresses as a browser should request them.
 *
 * - HTML entities copied from a feed's markup are decoded. The Verge writes `&#038;` for `&` in its
 *   image links; left as is, everything after the `#` is treated as an anchor and dropped, with the
 *   size settings in it.
 * - Image servers that resize on request get a width when the address sets none, so a full
 *   original (6,724px and 3.5 MB in one case) is not downloaded for a slot under 900px wide.
 *
 * Applied when feeds are read and again when stories are shown, so addresses stored before this
 * fix are repaired too.
 */
const RESIZING_HOSTS = new Set(["platform.theverge.com"]);
const WIDTH = 1200;

export function cleanImageUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const decoded = raw.replace(/&(?:amp|#0*38|#x0*26);/gi, "&");
  let url: URL;
  try {
    url = new URL(decoded);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (RESIZING_HOSTS.has(url.hostname) && !url.searchParams.has("w") && !url.searchParams.has("resize")) {
    // Appended as text, so the existing parameters (e.g. "crop=0,0,100,100") keep their exact form.
    return `${decoded}${url.search ? "&" : "?"}w=${WIDTH}`;
  }
  return decoded;
}
