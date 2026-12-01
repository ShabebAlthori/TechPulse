// Publisher names and site icons as the interface shows them.
import { describe, expect, it } from "vitest";
import { sourceIcon, sourceName } from "@/lib/shared/publisher";
import { SOURCES } from "@/lib/server/sources";

describe("sourceName", () => {
  it("shows an Arabic publisher's name in the reader's language", () => {
    expect(sourceName("البوابة التقنية (AIT News)", "en")).toBe("AIT News");
    expect(sourceName("البوابة التقنية (AIT News)", "ar")).toBe("البوابة التقنية");
    expect(sourceName("عالم التقنية (Tech-WD)", "en")).toBe("Tech-WD");
    expect(sourceName("عالم التقنية (Tech-WD)", "ar")).toBe("عالم التقنية");
  });

  it("works with the English name first too", () => {
    expect(sourceName("AIT News (البوابة التقنية)", "ar")).toBe("البوابة التقنية");
    expect(sourceName("AIT News (البوابة التقنية)", "en")).toBe("AIT News");
  });

  it("leaves other names unchanged", () => {
    for (const name of ["TechCrunch", "SiliconANGLE — Data", "Google — The Keyword", "Acme (Beta)", "MIT Technology Review Arabia"]) {
      expect(sourceName(name, "en")).toBe(name);
      expect(sourceName(name, "ar")).toBe(name);
    }
  });

  it("gives every registered source a single-script name in both languages", () => {
    for (const s of SOURCES) {
      for (const lang of ["en", "ar"] as const) {
        const shown = sourceName(s.name, lang);
        expect(/[؀-ۿ]/.test(shown) && /[A-Za-z]/.test(shown), `${s.id} ${lang}: ${shown}`).toBe(false);
      }
    }
  });
});

describe("sourceIcon", () => {
  it("uses the site's declared icon where favicon.ico is blank", () => {
    expect(sourceIcon("https://techcrunch.com")).toEqual({ url: expect.stringContaining("techcrunch.com/wp-content/") });
    expect(sourceIcon("https://techcrunch.com/category/robotics/")).toEqual(sourceIcon("https://techcrunch.com"));
    expect(sourceIcon("https://github.blog")).toEqual({ url: expect.stringContaining("github.blog/wp-content/") });
    expect(sourceIcon("https://about.fb.com/news/")).toEqual({ mark: "meta" });
  });

  it("falls back to /favicon.ico on the homepage's origin", () => {
    expect(sourceIcon("https://www.theverge.com/games")).toEqual({ url: "https://www.theverge.com/favicon.ico" });
  });

  it("returns null without a usable homepage", () => {
    expect(sourceIcon(undefined)).toBeNull();
    expect(sourceIcon("not a url")).toBeNull();
  });
});
