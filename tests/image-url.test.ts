// Publisher image addresses: entities from feed markup decoded, resizing servers asked for a width.
import { describe, expect, it } from "vitest";
import { cleanImageUrl } from "@/lib/shared/image-url";
import { parseFeed } from "@/lib/server/feed-parser";

const VERGE = "https://platform.theverge.com/wp-content/uploads/sites/2/2026/12/photo.jpg";

describe("cleanImageUrl", () => {
  it("decodes the & that feed markup writes as an entity", () => {
    expect(cleanImageUrl("https://news.xbox.com/a.jpg?w=800&#038;h=450")).toBe("https://news.xbox.com/a.jpg?w=800&h=450");
    expect(cleanImageUrl("https://example.com/a.jpg?a=1&amp;b=2")).toBe("https://example.com/a.jpg?a=1&b=2");
  });

  it("asks The Verge's image server for 1200px, keeping its other settings as written", () => {
    expect(cleanImageUrl(`${VERGE}?quality=90&#038;strip=all&#038;crop=0,0,100,100`)).toBe(`${VERGE}?quality=90&strip=all&crop=0,0,100,100&w=1200`);
    expect(cleanImageUrl(VERGE)).toBe(`${VERGE}?w=1200`);
    expect(cleanImageUrl(`${VERGE}?w=640`)).toBe(`${VERGE}?w=640`);
  });

  it("leaves other addresses alone and rejects unusable ones", () => {
    expect(cleanImageUrl("https://cdn.example.com/a.jpg?x=1&y=2")).toBe("https://cdn.example.com/a.jpg?x=1&y=2");
    expect(cleanImageUrl(null)).toBeNull();
    expect(cleanImageUrl("not a url")).toBeNull();
    expect(cleanImageUrl("javascript:alert(1)")).toBeNull();
  });
});

describe("feed images", () => {
  it("stores a decoded, sized image address from the article markup", () => {
    const xml = `<?xml version="1.0"?><rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>T</title>
      <item><title>A story</title><link>https://www.theverge.com/a</link><pubDate>Tue, 08 Dec 2026 10:00:00 GMT</pubDate>
      <content:encoded><![CDATA[<figure><img src="${VERGE}?quality=90&#038;strip=all" /></figure><p>Text.</p>]]></content:encoded></item>
    </channel></rss>`;
    const [item] = parseFeed(xml).items;
    expect(item.imageUrl).toBe(`${VERGE}?quality=90&strip=all&w=1200`);
  });
});
