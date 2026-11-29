import Image from "next/image";
import Link from "next/link";
import { go, type Desk } from "@/lib/windows";
import type { Drawing } from "@/lib/desk-data";

export default function ArtContent({ desk, drawings }: { desk: Desk; drawings: Drawing[] }) {
  const { tag } = desk;
  // every tag used by any drawing, no duplicates, A–Z
  const tags = Array.from(new Set(drawings.flatMap((d) => d.tags ?? []))).sort();
  // only the drawings with this tag (or all of them when there's no tag)
  const items = tag ? drawings.filter((d) => d.tags?.includes(tag)) : drawings;

  return (
    <>
      <nav className="chips">
        <Link href={go(desk, "/art", { tag: null })} className={!tag ? "chip on" : "chip"}>all</Link>
        {tags.map((t) => (
          <Link
            key={t}
            href={go(desk, "/art", { tag: t })}
            className={t === tag ? "chip on" : "chip"}
          >
            {t}
          </Link>
        ))}
      </nav>

      {items.length === 0 && <p>No drawings here yet.</p>}

      <ul className="gallery">
        {items.map((item) => (
          <li key={item.id}>
            <Link href={go(desk, `/art/${item.id}`)} className="tile">
              <Image
                src={item.url}
                alt={item.title}
                width={0}
                height={0}
                sizes="(max-width: 720px) 50vw, 240px"
              />
              <span className="tile-title">{item.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
