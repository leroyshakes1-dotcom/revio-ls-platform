import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/cms/",
        "/api/",
        "/login",
        "/signup",
        "/account/",
      ],
    },
    sitemap: "https://revioautomotive.com/sitemap.xml",
  };
}
