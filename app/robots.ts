import type { MetadataRoute } from "next";
import { SITE } from "@/lib/config";


const AI_TRAINING_BOTS = [
  "GPTBot", // OpenAI training
  "ClaudeBot", // Anthropic training
  "Google-Extended", // Gemini training (Google Search is unaffected)
  "Applebot-Extended", // Apple AI training (Siri/Spotlight unaffected)
  "meta-externalagent", // Meta
  "CCBot", // Common Crawl, used by many AI datasets
  "Bytespider",
  "Amazonbot",
  "cohere-training-data-crawler",
  "Diffbot",
  "ImagesiftBot",
];

// served as /robots.txt
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/*?open=", "/*?tag=", "/*?sort="] },
      { userAgent: AI_TRAINING_BOTS, disallow: "/" },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}