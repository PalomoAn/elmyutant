import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import WindowStack from "@/components/WindowStack";
import DeskLink from "@/components/DeskLink";
import DeskWindow from "@/components/DeskWindow";
import { getDeskData } from "@/lib/desk-data";
import { SITE } from "@/lib/config";

// Built once per drawing and cached; rebuilt at most once an hour, or when I
// upload/delete from /admin. A drawing added later is built on its first visit.
export const revalidate = 3600;

export async function generateStaticParams() {
  const { drawings } = await getDeskData();
  return drawings.map((d) => ({ id: String(d.id) }));
}

// the drawing, plus the ones before and after it, from the list every page loads anyway
async function find(id: string) {
  const data = await getDeskData();
  const i = data.drawings.findIndex((d) => String(d.id) === id);
  if (i === -1) return null;
  return {
    data,
    item: data.drawings[i],
    prev: i > 0 ? data.drawings[i - 1].id : null,
    next: i < data.drawings.length - 1 ? data.drawings[i + 1].id : null,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const found = await find(id);
  if (!found) return {};
  const { item } = found;
  return {
    title: item.title,
    description: item.description || `A drawing by ${SITE.name}: ${item.title}.`,
    alternates: { canonical: `/art/${id}` },
  };
}

export default async function ArtViewer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const found = await find(id);
  if (!found) notFound();
  const { data, item, prev, next } = found;

  return (
    <WindowStack data={data}>
      <DeskWindow id="art-view" title={item.title}>
        <div className="viewer-frame">
          <Image
            className="viewer-img"
            src={item.url}
            alt={item.title}
            fill
            sizes="(max-width: 760px) 100vw, 720px"
          />
        </div>

        <nav className="viewer-nav">
          {prev ? (
            <DeskLink href={`/art/${prev}`}>← Newer</DeskLink>
          ) : (
            <span className="off">← Newer</span>
          )}
          <DeskLink href="/art" set={{ tag: null }}>All</DeskLink>
          {next ? (
            <DeskLink href={`/art/${next}`}>Older →</DeskLink>
          ) : (
            <span className="off">Older →</span>
          )}
        </nav>

        {item.description && <p>{item.description}</p>}

        <p className="post-date">
          {new Date(item.created_at).toLocaleDateString()}
        </p>

        {item.tags.length > 0 && (
          <p className="tags">
            {item.tags.map((tag) => (
              <DeskLink key={tag} href="/art" set={{ tag }} className="chip">
                {tag}
              </DeskLink>
            ))}
          </p>
        )}
      </DeskWindow>
    </WindowStack>
  );
}