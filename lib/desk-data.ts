import { cache } from "react";
import { getIllustrations, imageUrl, type Illustration } from "./illustrations";
import { getPostList, type Post } from "./posts";
import { getFilms, type Film } from "./letterboxd";

export type Drawing = Illustration & { url: string };
export type PostSummary = Pick<Post, "id" | "slug" | "title" | "created_at">;
export type FilmSummary = Pick<Film, "id" | "title" | "year" | "rating" | "poster">;

export type DeskData = {
    drawings: Drawing[];
    posts: PostSummary[];
    films: FilmSummary[];
};

async function filmsOrEmpty(): Promise<FilmSummary[]> {
    try {
        const films = await getFilms();
        return films.map(({ id, title, year, rating, poster }) => ({ id, title, year, rating, poster }));
    } catch {
        return [];
    }
}

export const getDeskData = cache(async (): Promise<DeskData> => {
       const [illustrations, posts, films] = await Promise.all([
        getIllustrations(),
        getPostList(),
        filmsOrEmpty(),
    ]);
     return {
        drawings: illustrations.map((i) => ({ ...i, url: imageUrl(i.image_path) })),
        posts,
        films,
    };
});
