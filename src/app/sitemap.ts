import { MetadataRoute } from "next";
import { getAllSEOPages } from "@/utils/seoPages";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://wishcraft.com";

  // Core static website paths
  const corePaths = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/builder`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
  ];

  // Dynamic SEO keyword landing pages
  const seoPaths = getAllSEOPages().map((page) => ({
    url: `${baseUrl}/${page.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...corePaths, ...seoPaths];
}
