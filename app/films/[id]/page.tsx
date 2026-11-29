import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import DeskWindow from "@/components/DeskWindow";
import WindowStack from "@/components/WindowStack";
import { getFilms, stars } from "@/lib/letterboxd";
import { SITE } from "@/lib/config";
import { getDeskData } from "@/lib/desk-data";

export const revalidate = 3600;

// if Letterboxd is down at build time, build no films now and render each on first visit
export async function generateStaticParams() {
    try {
        const films = await getFilms();
        return films.map((f) => ({ id: f.id }));
    } catch {
        return [];
    }
}

// getFilms uses fetch, which Next.js already shares between metadata and page
export async function generateMetadata({
    params,
}: {
    params: Promise<{ id: string }>;
}): Promise<Metadata> {
    const { id } = await params;
    const film = (await getFilms()).find((f) => f.id === id);
    if (!film) return {};
    const review = film.review[0]?.replace(/\s+/g, " ").trim();
    return {
        title: `${film.title} (${film.year})`,
        description: review
            ? (review.length > 155 ? review.slice(0, 154).trimEnd() + "…" : review)
            : `${SITE.name} thoughts on ${film.title} (${film.year}): ${stars(film.rating)}.`,
        alternates: { canonical: `/films/${id}` },
    };
}

export default async function FilmPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const [films, data] = await Promise.all([getFilms(), getDeskData()]);
    const film = films.find((f) => f.id === id);

    if (!film) notFound();

    return (
        <WindowStack data={data}>
            <DeskWindow id="films-view" title={film.title} width={700} x={110} y={50}>
                <div className="film-detail">
                    {film.poster && (
                        <div className="poster">
                            <Image src={film.poster} alt={film.title} fill sizes="200px" />
                        </div>
                    )}
                    <div>
                        <h2>
                            {film.title} ({film.year})
                        </h2>
                        <p className="post-date">
                            {stars(film.rating)} {film.liked && "♥"} {film.rewatch && "↻"} ·
                            watched {film.watched}
                        </p>
                        {film.review.length === 0 ? (
                            <p>No written review.</p>
                        ) : (
                            film.review.map((paragraph, i) => <p key={i}>{paragraph}</p>)
                        )}
                        <p>
                            <a href={film.link} target="_blank" rel="noopener noreferrer">
                                View on Letterboxd
                            </a>
                        </p>
                    </div>
                </div>
            </DeskWindow>
        </WindowStack>
    );
}
