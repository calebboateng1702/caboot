import type { MetadataRoute } from "next";

const baseUrl = "https://cabex-quiz.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["/", "/join", "/login", "/register"];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : 0.6,
  }));
}
