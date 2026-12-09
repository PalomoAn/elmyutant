import type { MetadataRoute } from "next";
import { SITE } from "@/lib/config";

// Crawlers that collect content to train AI models. Blocked to protect my art.
// AI search and "read this page for me" fetchers (OAI-SearchBot, ChatGPT-User,
// Claude-User, Claude-SearchBot, PerplexityBot) are allowed, so recruiters
// using AI tools can still find and read my portfolio.
// Only honest bots read robots.txt; names change, so check this list now and then.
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

// Bots that build link previews (the card with title and image) when someone
// shares a link. They fetch only the shared URL and don't crawl, so they may read
// the ?open= variants too: links copied from the address bar keep their preview.
// A bot that matches its own group ignores the "*" group, so /admin is repeated here.
const LINK_PREVIEW_BOTS = [
  "Twitterbot", // X
  "LinkedInBot",
  "facebookexternalhit", // Facebook, Instagram, Messenger
  "WhatsApp",
  "Discordbot",
  "Slackbot-LinkExpanding",
  "TelegramBot",
];

// served as /robots.txt
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // The ?open=, ?tag= and ?sort= variants are the same pages (canonical
        // tags point to the clean URL), so honest crawlers can skip them.
        // Only these params, not "/*?": that would also block /_next/image?url=...
        // and keep my drawings out of Google Images.
        disallow: ["/admin", "/*?open=", "/*?tag=", "/*?sort="],
      },
      { userAgent: LINK_PREVIEW_BOTS, allow: "/", disallow: "/admin" },
      { userAgent: AI_TRAINING_BOTS, disallow: "/" },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}