import { MetadataRoute } from "next";
import { getVehicles, getReviews, getManufacturers, getDealers } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://revioautomotive.com";

  // Fetch dynamic database content
  const vehicles = await getVehicles().catch(() => []);
  const reviews = await getReviews().catch(() => []);
  const manufacturers = await getManufacturers().catch(() => []);
  const dealers = await getDealers().catch(() => []);

  const vehicleUrls = vehicles.map((v) => ({
    url: `${baseUrl}/marketplace/${v.id}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  const reviewUrls = reviews.map((r) => ({
    url: `${baseUrl}/ls-performance/reviews/${r.id}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const manufacturerUrls = manufacturers.map((m) => ({
    url: `${baseUrl}/manufacturers/${m.slug || m.id}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const dealerUrls = dealers.map((d) => ({
    url: `${baseUrl}/dealers/${d.slug || d.id}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  // Static site pages
  const staticRoutes = [
    "",
    "/marketplace",
    "/sell",
    "/ls-performance",
    "/compare",
    "/inspection",
    "/finance",
    "/contact",
    "/about",
    "/privacy",
    "/terms",
    "/advice",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.9,
  }));

  return [...staticRoutes, ...vehicleUrls, ...reviewUrls, ...manufacturerUrls, ...dealerUrls];
}
