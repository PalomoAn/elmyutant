import Image from "next/image";
import Link from "next/link";
import Tape from "@/components/Tape";
import { stars } from "@/lib/stars";
import type { FilmSummary as Film } from "@/lib/desk-data";
import { SITE } from "@/lib/config";
import { go, type Desk } from "@/lib/windows";

const WIDTHS = [46, 52, 44, 50, 48, 54, 45, 51];

function tone(rating: number | null) {
  if (rating === null) return "#3a3144";
  if (rating >= 4.5) return "var(--blood)"; // loved it
  if (rating >= 3.5) return "var(--plum)"; // liked it
  return "#3a3144";
}

type SortKey = "recent" | "rating" | "year";
const SORT_KEYS: SortKey[] = ["recent", "rating", "year"];

const SORTERS: Record<SortKey, (a: Film, b: Film) => number> = {
  recent: () => 0, // the feed already comes newest first
  rating: (a, b) => (b.rating ?? -1) - (a.rating ?? -1),
  year: (a, b) => b.year - a.year,
};

export default function FilmsContent({ desk, films }: { desk: Desk; films: Film[] }) {
  const { sort } = desk;
  const mode: SortKey = SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : "recent";

  const sorted = [...films].sort(SORTERS[mode]);
  return (
    <>
      <p className="shelf-note">
        My latest films, from Letterboxd.{" "}
        <a
          href={`https://letterboxd.com/${SITE.letterboxd}/films/`}
          target="_blank"
          rel="noopener noreferrer"
        >
          See all on Letterboxd →
        </a>
      </p>
      <nav className="chips">
        {SORT_KEYS.map((key) => (
          <Link
            key={key}
            href={go(desk, "/films", { sort: key })}
            className={key === mode ? "chip on" : "chip"}
          >
            {key}
          </Link>
        ))}
      </nav>
      <div className="shelf">
        {sorted.map((film) => (
          <Tape
            key={film.id}
            href={go(desk, `/films/${film.id}`)}
            label={`${film.title}, ${film.year}, ${stars(film.rating)}`}
            width={WIDTHS[film.title.length % WIDTHS.length]}
            side={
              film.poster ? (
                <Image src={film.poster} alt="" fill sizes="130px" />
              ) : null
            }
          >
            <span className="stripe" style={{ background: tone(film.rating) }}>
              {film.rating ?? "–"}
            </span>
            <span className="stitle">
              <span>{film.title}</span>
            </span>
            <span className="syear">{film.year}</span>
          </Tape>
        ))}
      </div>
    </>
  );
}
