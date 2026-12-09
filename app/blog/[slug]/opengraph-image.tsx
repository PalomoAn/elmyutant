import {getPost} from "@/lib/posts";
import {SITE} from "@/lib/config";
import {OG_SIZE, shareCard} from "@/lib/og-card";

// Share image for every blog post, generated from the post's title and date.
// Built at deploy time (and on revalidate), so new posts get one without doing anything.
// Preview: npm run dev, then open /blog/<slug>/opengraph-image

export const alt = `Blog post on ${SITE.name}`;
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

export default async function Image({params}: {params: Promise<{slug: string}>}) {
    const {slug} = await params;
    const post = await getPost(slug);
    return shareCard({
        title: post?.title ?? SITE.name,
        kicker: post
            ? new Date(post.created_at).toLocaleDateString("en-US", {year: "numeric", month: "long", day: "numeric", timeZone: "UTC"})
            : "",
    });
}
