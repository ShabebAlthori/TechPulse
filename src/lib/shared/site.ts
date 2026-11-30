// Site identity shared by page metadata (built into the HTML) and the browser (translated titles).

export const SITE_NAME = "TechPulse";

/** "Search · TechPulse"; the bare site name when there is no page name. */
export function pageTitle(name?: string | null): string {
  return name ? `${name} · ${SITE_NAME}` : SITE_NAME;
}
