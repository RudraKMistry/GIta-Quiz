import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/terms"],
        disallow: ["/admin", "/admin/", "/api/", "/test", "/quiz", "/s/"],
      },
    ],
  };
}
