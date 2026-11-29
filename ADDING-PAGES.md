# Adding pages

How to add a new window to the desktop, and how to add a page that isn't a window. The example is an imaginary "Music" window at `/music`.

## Checklist
1. Register the window in `lib/windows.ts` (type + `WINDOWS` entry).
2. Write the content as a component in `components/` (no fetching inside it).
3. If it shows data, load it in `lib/desk-data.ts`.
4. Add a `case` for it in `components/WindowStack.tsx`.
5. Create `app/music/page.tsx` (the same few lines as every window).
6. Add a desktop icon (and a menu item if I want one).
7. Add the route to `app/sitemap.ts`.
8. Build and check the route shows `○`, not `ƒ`.

## The one rule
**Pages never read `searchParams`.** Reading it makes a page render on every request, and every `?open=` combination becomes its own URL. That's how a bot crawl turned into ~790K function calls. The page loads data and stays static; `WindowStack` reads `?open=`, `?tag=` and `?sort=` in the browser.

## 1. Register it in `lib/windows.ts`
Add the id to the type, and an entry with its route, title, size and position:
```ts
export type WinId = "welcome" | "work" | "blog" | "art" | "films" | "settings" | "trash" | "music";

export const WINDOWS: Record<WinId, WinDef> = {
  // ...
  music: { route: "/music", title: "Music", width: 600, x: 110, y: 44 },
};
```
- `WINDOWS` is a `Record<WinId, …>`, so TypeScript complains if I add the id and forget the entry.
- `title` is used for the title bar and the browser tab title.
- `x` and `y` are where the window opens, measured from below the menu bar. Pick values that don't sit exactly on top of another window.

## 2. Write the content as a component
`components/MusicContent.tsx` holds what goes inside the window, with no `<Window>` around it. It **runs in the browser** (because `WindowStack` is a client component), so it can't be `async` and can't talk to Supabase. Data comes in as a prop:
```tsx
import Link from "next/link";
import type { Song } from "@/lib/desk-data";
import { go, type Desk } from "@/lib/windows";

export default function MusicContent({ desk, songs }: { desk: Desk; songs: Song[] }) {
  return (
    <>
      <p>Songs I have on repeat.</p>
      {songs.map((s) => (
        <Link key={s.id} href={go(desk, `/music/${s.id}`)}>{s.title}</Link>
      ))}
    </>
  );
}
```
- **Every internal link uses `go(desk, "/path")`**, never a plain `"/path"` string. A plain string drops `?open=` and closes the other windows.
- To change a filter: `go(desk, "/art", { tag: "oc" })`. A string sets it, `null` clears it, and leaving it out keeps it. Filtering and sorting happen here, on the list it was given (see `ArtContent`, `FilmsContent`).
- External links (`https://…`, `mailto:`) stay as normal `<a>` tags.
- No links inside? Then it doesn't need the `desk` prop (like `WorkContent` and `TrashContent`).
- Only `import type` from `lib/desk-data.ts`. A normal import would pull Supabase into the browser.
- Dates: pass `timeZone: "UTC"` to `toLocaleDateString`, or the server (UTC) and the browser (my time zone) can disagree and React shows a hydration error.

## 3. Load its data in `lib/desk-data.ts`
Skip this if the window has no data. Otherwise add a type with only the fields the window shows, and load it in `getDeskData()` next to the others:
```ts
export type Song = Pick<SongRow, "id" | "title">;

export type DeskData = {
  // ...
  songs: Song[];
};

// inside getDeskData(), in the Promise.all:
const [illustrations, posts, films, songs] = await Promise.all([..., getSongs()]);
// and in the return:
songs: songs.map(({ id, title }) => ({ id, title })),
```
- Every page carries this data (any window can be open behind any page), so keep it small: no long text, no review bodies.
- If the source is outside my control (like Letterboxd), wrap it in try/catch and return `[]`, so a failure shows an empty window instead of breaking every page and the build.

## 4. Add it to `components/WindowStack.tsx`
One line in the `Content` switch, plus the import:
```tsx
case "music": return <MusicContent desk={desk} songs={data.songs} />;
```
TypeScript **won't** warn me if I forget this. The window would open empty.

## 5. Create `app/music/page.tsx`
```tsx
import WindowStack from "@/components/WindowStack";
import { getDeskData } from "@/lib/desk-data";
import { windowMetadata } from "@/lib/windows";

export const metadata = windowMetadata("music");

// Built once and served from the CDN; rebuilt at most once an hour
// (or right away when I publish from /admin). ?open= is read in the browser.
export const revalidate = 3600;

export default async function MusicPage() {
  return <WindowStack data={await getDeskData()} />;
}
```
- `windowMetadata` gives the tab title and the canonical URL (without `?open=`).
- **No `searchParams`, no `force-dynamic`.** Even windows with Supabase data stay static; `revalidate` and the admin's `revalidatePath("/", "layout")` keep them fresh.
- If the admin can change this data, its server action must call `revalidatePath("/", "layout")`, because every page carries it.

## 6. Put it on the desktop
- **Icon:** draw a pixel icon in `components/icons.tsx`, then add it to `ICONS` in `components/DesktopIcons.tsx`:
  ```tsx
  { href: "/music", label: "Music", Icon: MusicIcon },
  ```
- **Menu (optional):** in `components/MenuBar.tsx`, use `DeskLink`, not `Link`, so it keeps `?open=`:
  ```tsx
  <DeskLink role="menuitem" href="/music">Music</DeskLink>
  ```
- **Space check:** an 8th icon makes the column taller. Check a short laptop screen (about 1366×650) and make sure all icons still fit. If not, adjust the `max-height` media queries for `.icons` in `app/globals.css`.

## 7. Add it to the sitemap
If it should show up on Google, add `"/music"` to the `windows` list in `app/sitemap.ts`. If it has detail pages, add those too (like posts, drawings and films).

## Detail pages (`/music/[id]`)
Detail pages are **not** added to `WINDOWS`. They open in front, and their list window stays open behind them. Copy `app/art/[id]/page.tsx`:
```tsx
import DeskLink from "@/components/DeskLink";
import DeskWindow from "@/components/DeskWindow";
import WindowStack from "@/components/WindowStack";
import { getDeskData } from "@/lib/desk-data";

export const revalidate = 3600;

// which ids exist, so each one is built ahead of time
export async function generateStaticParams() {
  const { songs } = await getDeskData();
  return songs.map((s) => ({ id: String(s.id) }));
}

export default async function SongPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [song, data] = await Promise.all([getSong(id), getDeskData()]);
  if (!song) notFound();

  return (
    <WindowStack data={data}>
      <DeskWindow id="music-view" title={song.title}>
        ...
        <DeskLink href="/music">Back to Music</DeskLink>
      </DeskWindow>
    </WindowStack>
  );
}
```
- `generateStaticParams` returns **strings** (`String(s.id)`), or the build fails if the id column is a number. Items added later still work: they're built on their first visit, then cached.
- `DeskWindow`, not `Window`: it works out its own close link (back to `/music`, keeping the other windows) in the browser. No `closeHref`.
- `DeskLink`, not `Link` + `go()`: links inside a detail window are server-rendered, and the server doesn't know `?open=` anymore. `DeskLink` reads it from `WindowStack`'s context. Filters: `<DeskLink href="/art" set={{ tag }}>`.
- `id="music-view"`: one id shared by all songs, so the window keeps its drag position and doesn't pop when going from one song to the next.
- Add `generateMetadata` for the tab title. If it needs the full item (not just the summary in `getDeskData`), wrap the fetch in React's `cache()` so the page and the metadata share one database call (see `app/blog/[slug]/page.tsx`).

## Pages that aren't windows
A page like `/shutdown`, which should never sit behind other windows, needs none of this: just the folder and a `page.tsx`, like before. Links to it are plain `Link`s. Give it `export const metadata = { title: "..." }` for the tab title.

## Quick test after adding a window
- `npm run build`: the new route shows `○` (or `●` for detail pages). `ƒ` means something reads `searchParams` or the request.
- Open it from the icon: it pops in, and the window I was on stays open behind it.
- Click a link inside it: the other windows stay open.
- Close it: the window behind comes forward.
- Type `/music?open=art,films` in the address bar: three windows, Music in front.
- On the phone width (under 760px), only the front window shows.
- `npm run build` passes.