import {cache} from "react";
import type {Metadata} from "next";
import {notFound} from "next/navigation";
import WindowStack from "@/components/WindowStack";
import ReactMarkdown from "react-markdown";
import DeskLink from "@/components/DeskLink";
import DeskWindow from "@/components/DeskWindow";
import {getPost, getPostList} from "@/lib/posts";
import {getDeskData} from "@/lib/desk-data";

export const revalidate = 3600;

export async function generateStaticParams() {
    const posts = await getPostList();
    return posts.map((p) => ({slug: p.slug}));
}

// metadata and page ask for the same post: one database call
const getOne = cache(getPost);

// first ~155 characters of the post, with the markdown symbols taken out
function excerpt(markdown: string) {
    const text = markdown
        .replace(/!\[[^\]]*\]\([^)]*\)/g, "")      // images
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")   // links: keep the text
        .replace(/[#>*_`~]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    return text.length > 155 ? text.slice(0, 154).trimEnd() + "…" : text;
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{slug: string}>;
}): Promise<Metadata> {
    const {slug} = await params;
    const post = await getOne(slug);
    if (!post) return {};
    return {
        title: post.title,
        description: excerpt(post.body) || undefined,
        alternates: {canonical: `/blog/${slug}`},
    };
}

export default async function PostPage({
    params,
}: {
    params: Promise<{slug: string}>;
}) {
    const {slug} = await params;
    const [post, data] = await Promise.all([getOne(slug), getDeskData()]);
    if(!post) notFound();

    return(
        <WindowStack data={data}>
            <DeskWindow id="blog-view" title={post.title} width={620} x={120} y={60}>
                <h1>{post.title}</h1>
                <p className="post-date">
                    {new Date(post.created_at).toLocaleDateString()}
                </p>
                <div className="post-body">
                     <ReactMarkdown>{post.body}</ReactMarkdown>
                </div>
                <p><DeskLink href="/blog">Back to Diary</DeskLink></p>
            </DeskWindow>
        </WindowStack>
    );
}
