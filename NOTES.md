# elMyutant: learning notes

My notes for the elMyutant project, by stage, with answers to the checkpoint questions at the end.

## Stage 1: routes and Git
- A folder in `app/` is a route. `app/blog/page.tsx` is `/blog`. The `app/` folder is not part of the URL.
- A page is a component with a `default export`.
- `Link` from `next/link` navigates without a full page reload. Check it in the Network tab.
- Run `npm` and `git` from inside the project folder, not from the folder above.
- Commit after each stage: `git add .`, `git commit -m "..."`, `git push`.
- Never commit `.env*.local` or the Supabase `service_role` key.

## Stage 2: the OS look
**Fonts, config and layout**
- `lib/config.ts` holds the site name in one place (`SITE`), so I change it once.
- `next/font` downloads fonts and serves them from my own site. `variable: "--ui"` creates a CSS variable.
- `layout.tsx` wraps every page. `{children}` is where the current page goes. Anything placed in the layout (like `MenuBar`) stays on screen while pages change.

**Server and client components**
- Components are server components by default.
- A component needs `"use client"` (exact lowercase, first line) when it uses clicks, `useState`, `useEffect` or `useRouter`.
- `Window` is a client component because of the close button. `MenuBar` is a server component because it has no interaction.
- A client component can wrap server content through `children`.

**React basics**
- Props are a component's inputs. `{title}` inserts a JavaScript value into JSX.
- An optional prop (`closeHref?: string`) with a default (`= "/"`) keeps old callers working.
- A list needs a unique `key` on each item. If the list is plain strings that don't repeat, the string is its own key.
- A capitalized name in JSX (`<Icon />`) is a component. A lowercase one is an HTML tag.
- `useState("")` holds a value. `useEffect` runs only in the browser, after the page appears. `[]` means "run once". Its return function cleans up (`clearInterval`).
- The clock starts empty so the server HTML and the browser HTML match, which avoids a hydration warning.
- `router.back()` depends on history and breaks on direct links. An explicit `closeHref` always works.

**Imports and files**
- `@/` means the project root. A file must sit where its import path points.
- Files with JSX must end in `.tsx`. Dozens of errors in one file usually mean a wrong name.
- A missing closing `}` is a syntax error, and Next.js stops updating until it's fixed.

**CSS**
- Class names must match exactly, including capital letters.
- `.menubar nav` means "a nav inside .menubar". The space means "inside of".
- Hover styles go inside `@media (hover: hover)`.
- `margin-left: auto` pushes an item to the right.
- Grid items with an explicit column still use auto-placement for the row. Give them the same `grid-row`.
- `transform: translateY()` moves something by exact pixels. Padding on a centered box moves it by half.
- A rule with a missing or extra brace makes the browser drop it silently.

## Stage 3: Supabase blog
**Database and security**
- Row Level Security makes the database decide who can read or write each row. A **grant** decides whether a role can touch a table at all, and a **policy** decides which rows. I need both.
- The `anon` key is safe in the browser only because of RLS. The `service_role` key is never used in my code.
- RLS hides rows without an error. An empty list with `error: null` means check the data and the policies. `console.log({ data, error })` tells the difference fast.

**Reading data**
- A server component can be `async` and `await` data directly.
- Data fetching goes in `lib/`, and the page stays thin.
- A `[slug]` folder is a dynamic route. In Next.js 16 `params` is a Promise (`Promise<{ slug: string }>`) and I `await` it.
- `notFound()` shows the 404 page.
- Empty arrays and objects are truthy. `null` is falsy. `?? []` is right for a list, wrong for a single item.

**Login and writing data**
- `@supabase/ssr` stores the login in cookies, so the server knows who I am.
- A server action needs lowercase `"use server"` and a `<form action={fn}>` that contains the inputs and the submit button.
- Always check `getUser()` inside the action too. A page check isn't enough, because anyone can call an action directly. RLS is a third layer.
- Supabase calls return `{ data, error }`. Always destructure and check `error`. A failed insert doesn't throw by itself.
- Ids are UUID strings. `Number(id)` gives `NaN`, and an update that matches zero rows doesn't error. Type them as `string`.
- Markdown is stored as plain text and turned into HTML at render time.

## Stage 4: illustrations
- Supabase bucket and table names are case-sensitive, and policies refer to them by exact name. `new row violates row-level security policy` on an upload can mean the bucket name doesn't match.
- Server actions have a 1 MB body limit by default, so I raise it in `next.config.mjs`. On Vercel the real ceiling is about 4.5 MB per request, so use `4mb`.
- Upload first, insert the row second, and delete the file if the insert fails, so no orphans are left.
- `next/image` needs `remotePatterns` for the Supabase host. Config changes need a server restart.
- `fill` needs a positioned parent (`position: relative`). Without one the image stretches over the whole screen.
- Without stored dimensions: `width={0} height={0}` plus CSS `width: 100%; height: auto` keeps the real proportions. CSS `columns` gives a masonry layout.
- I resize to 2000 px and convert to WebP with `sharp` on upload (1,859 KB became 79 KB). Originals stay on my computer.
- Free tier: 1 GB file storage, 500 MB database, 5 GB egress per month.

## Stage 5: films, work, effects, deploy
**External data**
- The Letterboxd RSS feed is XML. `fast-xml-parser` turns it into objects. `parseTagValue: false` keeps everything as text, and `isArray` makes sure a one-item feed is still a list.
- External data is untrusted: I parse it to plain text, decode entities (`&#039;`), and never inject its HTML. React escapes `{text}` by default. `dangerouslySetInnerHTML` is only for text I wrote myself.
- `fetch(..., { next: { revalidate: 3600 } })` caches the feed for an hour, so new reviews show up without a redeploy.
- The feed only holds ~50 entries. The page says so and links to the full list.
- Filter out entries that aren't films, or the title becomes `"undefined"`.

**Reading the URL and sorting**
- Sort choices live in the URL (`?sort=rating`). At first a server page read `searchParams` (a Promise); since Stage 6 the browser reads it with `useSearchParams()` (see below).
- I validate the value before using it, because anyone can type `?sort=banana`. `[...films].sort(...)` sorts a copy, since `sort` changes the original.
- Equal CSS rules stack and the later one wins. Search for a selector before pasting a new rule for it.

**Client components with behaviour**
- `Tape` is a client component: `e.preventDefault()` stops the link, `setPulled(true)` adds a class, `setTimeout` waits for the animation, then `router.push`. The early `return`s keep ctrl+click and reduced motion working.
- `Menu` uses `useRef` to know if a click was inside, a `useEffect` that adds listeners and removes them in its cleanup, and a toggle `setOpen(!open)`.
- A conditional `{open && ...}` unmounts its content, so state inside it is lost. That's why Shut Down is its own route.
- `useState` is needed for things React must redraw. A plain variable changes but the screen doesn't.

**Screen effects**
- Effects are controlled by attributes on `<html>` (`data-scan`, `data-glow`, `data-motion`). CSS reacts to them, and Settings flips them and saves to `localStorage`.
- A small script in `<head>` applies the saved choice before the first paint, so there's no flash. `suppressHydrationWarning` on `<html>` is needed because the script changes it before React looks.
- Default for animations follows the visitor's `prefers-reduced-motion`.

**Deploy**
- Vercel builds on every push. `main` is the live site, other branches get preview URLs.
- Environment variables go in Vercel's settings. Only the anon key, never `service_role`.
- Windows ignores file-name capitals, Linux (Vercel) doesn't. `menu.tsx` vs `Menu.tsx` breaks a deploy.
- Supabase Site URL must be set to the live address.

## Stage 6: caching and bots
**What happened**
- A scraper (headless Chrome through residential proxies) crawled the site: ~10K "visitors", 99% desktop, almost no referrers, every page hit about equally. Real visitors land on one page; crawlers walk every link.
- Every window page read `searchParams`, so every page was `ƒ` (rendered by a function on every request). `?open=` made ~13,700 window combinations, each one a new URL, and `next/link` prefetched 15–30 links per page. ~13K page views became ~790K function invocations on the Hobby plan.
- Vercel Bot Protection was on, but in **Log** mode: it flagged 768K requests and let them all through. **Challenge** actually stops headless browsers; verified bots (Google, Apple) still pass.

**Static vs dynamic**
- The build's route table tells me: `○` static, `●` prerendered from `generateStaticParams`, `ƒ` rendered on every request. Check it after every change to a page.
- Reading `searchParams`, `cookies()` or `headers()` makes a page `ƒ`. So does `force-dynamic`. Admin pages should be `ƒ` (they read my login cookie); public pages shouldn't.
- `export const revalidate = 3600` (ISR): build once, serve from the CDN, rebuild at most once an hour. `revalidatePath()` rebuilds right away. `"/", "layout"` means the whole site, which I need because every page carries the drawings and posts.

**The fix: the browser reads the URL**
- Pages load data and stay static; `WindowStack` became a client component that reads `?open=`, `?tag=` and `?sort=` with `useSearchParams()`. Every URL variant shares one cached page.
- `useSearchParams()` on a prerendered page needs a `<Suspense>`. Its fallback is the page without a query string (just the focused window); that's what the cached HTML and crawlers get.
- `lib/desk-data.ts` loads drawings, posts and films once (`cache()` so metadata and page share it). Content components take them as props and filter/sort in the browser. Only the fields the windows need, to keep the HTML small.
- Client components can't be `async` and can't use my Supabase client. `import type` is fine: types disappear at compile time.
- `DeskContext` shares the desk with `DeskLink` and `DeskWindow`, so server-rendered detail windows still get the right links and close button.
- Dates rendered on the server and again in the browser need `timeZone: "UTC"`, or React reports a hydration mismatch.
- Detail pages use `generateStaticParams` (returns strings) so each drawing, post and film is built ahead of time. New ones are built on their first visit, then cached.

**Hosting and robots**
- A VPS or another host doesn't fix "every request runs code". Static pages on a CDN do, and they're free on Vercel.
- `robots.txt` only stops honest bots. I block AI **training** crawlers (GPTBot, ClaudeBot, CCBot…) but allow AI **search** and on-demand fetchers (OAI-SearchBot, ChatGPT-User, Claude-User, PerplexityBot), so recruiters using AI tools can still read my portfolio. `/*?` keeps honest crawlers off the `?open=` variants.

## Stage 7: share images for blog posts
**What it does**
- Every post gets its own share image (the card shown when a link is posted on Discord, X, LinkedIn…), made from its title and date. New posts get one automatically.
- `app/blog/[slug]/opengraph-image.tsx` is a special file: Next turns it into an image route (`/blog/<slug>/opengraph-image`) and adds the `og:image` tags to the post page by itself. The rest of the site keeps `app/opengraph-image.png`.
- `lib/og-card.tsx` holds the design, `shareCard({title, kicker, label, path})`. Cards for art, films or projects are another ~20-line `opengraph-image.tsx` that calls it with a different title and label.
- It's static like the post pages: built at deploy time, `revalidate = 3600`. It costs nothing per visit.

**How `next/og` works**
- `ImageResponse` turns JSX into a PNG (1200×630). It isn't a browser: only inline `style`, a subset of CSS, flexbox only. Every `div` with more than one child needs `display: "flex"`.
- Fonts have to be passed in as files: `ttf`, `otf` or `woff`, read with `readFile` from `assets/og/`. `next/font` and woff2 don't work there.
- **Variable fonts don't work.** Google's `PixelifySans[wght].ttf` crashed the render (`Cannot read properties of undefined (reading '256')`). The static copy from Fontsource works.
- If a character isn't in the font (`†`, `→` in Pixelify), `next/og` downloads a fallback font from the internet while rendering. That's unreliable at build time, so every character on the card has to come from the bundled fonts. `fc-query -f '%{charset}\n' font.ttf` shows what a font has.
- Dates need `timeZone: "UTC"` here too (see question 47), or the card and the page can show different days.

**Checking it**
- `npm run dev`, then open `/blog/<slug>/opengraph-image`. Without `.env.local`, test `shareCard()` from a throwaway route with a sample title, then delete the route and `.next/dev`.
- After a deploy, paste a post URL into opengraph.xyz to see the card the way each site shows it.
- X shows a small square unless the metadata has `twitter: {card: "summary_large_image"}` (one line in `layout.tsx`; not added yet).

## Workflow
- Changes apply on save. Restart only for `next.config`, `.env.local` or a new `npm install`.
- `rm -rf .next` clears the build cache when things look stale.
- `ERESOLVE` means two packages need incompatible versions of a third. `--legacy-peer-deps` is a last resort. Don't run `npm audit fix --force`.
- When something looks wrong: terminal first, then the browser console/Inspect, then the file itself (`cat`, `dir`, `grep`).
- On two machines: `git pull` before starting, commit and push when stopping. `.env.local` is recreated by hand.
- Before saving a file with blanks, Ctrl+F for `___`.

## Checkpoint questions
Quick self-test. Cover the answer, try to say it out loud, then check.

1. Why is the menu bar in `layout.tsx` and not copied into every page?
   - My answer: Because it's the same everywhere. In the layout I write it once and it just stays there while `{children}` swaps. If I pasted it into each page, I'd repeat myself and it would remount on every navigation.
2. Why does `MenuBar` get away without `"use client"` but `Window` doesn't?
   - My answer: `MenuBar` is just links plus a clock, so it can render on the server. `Window` has a close button that uses `useRouter`, and that only exists in the browser, so it needs `"use client"`.
3. Why did I give `Clock` its own file?
   - My answer: The clock ticks every second, so it needs `useState` and `useEffect`, so it has to be a client component. In its own file only the clock ships as client code, and `MenuBar` stays a server component.
4. What's that `[]` at the end of `useEffect` doing?
   - My answer: It's the dependency list. Empty means "run once, after the first render in the browser". The function I return from the effect is the cleanup, which runs when the component goes away.
5. Why does every server action call `getUser()` when the page already checked?
   - My answer: The page check only protects the page. A server action is basically a public endpoint, so someone could call it directly without ever opening my admin page. Checking inside the action makes it say no even then. RLS in the database is the third lock.
6. Grants vs RLS policies: what's the difference?
   - My answer: A grant says whether a role (`anon`, `authenticated`) can touch a table at all. A policy says which rows it can see or change. I need both. No grant means nothing works, no policy means RLS quietly shows zero rows.
7. Why did `Number(id)` break the update without any error?
   - My answer: My ids are UUID strings, and `Number("some-uuid")` is `NaN`. The update matched zero rows, and in Supabase an update that matches nothing isn't an error, so it silently did nothing. Typing the id as `string` would have caught it.
8. Why upload the file first and insert the row second?
   - My answer: If I insert first and the upload fails, the gallery shows a broken image. File first means a row only exists when its file does. If the insert then fails, I delete the file so nothing is left orphaned.
9. Why do I turn the Letterboxd review into plain text instead of showing the HTML?
   - My answer: It comes from outside my code, so I can't trust it. If I injected its HTML, a script inside could run on my site. I turn it into plain paragraphs and render them with `{text}`, which React escapes for me.
10. How do new reviews show up without me redeploying?
   - My answer: `revalidate: 3600` tells Next.js to reuse the cached feed for an hour. After that, the next visitor triggers a fresh fetch from Letterboxd, so new reviews just appear.
11. Why check `?sort=` before using it?
   - My answer: Anyone can type `?sort=banana` in the address bar. `SORTERS["banana"]` is `undefined`, and calling it would crash the page. I check against the allowed list and fall back to `recent`.
12. Why does `Tape` need `"use client"` but the films page doesn't?
   - My answer: `Tape` reacts to clicks, keeps state (`pulled`) and uses `useRouter`, so it has to run in the browser. The films page only fetches and renders, so it stays on the server and hands the tape contents down as `children`.
13. What does the `return` inside `useEffect` do in `Menu`?
   - My answer: It's the cleanup: it removes the two document listeners when the menu goes away. Without it, every time the menu showed up it would add more listeners that never leave, leaking memory and running stale handlers.
14. Why is a script in `<head>` applying my saved effects instead of React?
   - My answer: React runs after the page loads, so the page would paint with scanlines and then switch them off, a visible flash. The script runs before the first paint and sets the `data-` attributes on `<html>` right away. `suppressHydrationWarning` is there because it changes `<html>` before React looks.
15. Why did `menu.tsx` vs `Menu.tsx` only matter on Vercel?
   - My answer: Windows doesn't care about capital letters in file names, so `menu.tsx` matched `import Menu`. Vercel runs Linux, where they're two different files, so the import would fail and the deploy would break. VS Code warned me.
16. What happened with my two `.tile img` rules?
   - My answer: CSS doesn't replace a rule, it stacks them, and the later one wins for any property they both set. The old `aspect-ratio: 1` and `object-fit: cover` were second, so they overrode `height: auto` and everything stayed square. Search for a selector before pasting a new one.
17. Why is the Supabase `anon` key okay to have in the browser?
   - My answer: It only has the access that RLS and grants give the `anon` role, which is reading published posts and illustrations. Anyone can see the key, but it can't do more than that. The `service_role` key skips RLS, so it never goes in my code or in git.
18. Why are `params` and `searchParams` Promises in Next.js 16, and what do I do about it?
   - My answer: Next can start rendering before it has the request details, so they arrive as Promises. I type them as `Promise<...>` and `await` them in the (async) server component: `const { slug } = await params`.
19. What does `notFound()` do, and when did I use it?
   - My answer: It stops rendering and shows the 404 page. I use it when a lookup finds nothing, like `/blog/some-slug` or `/films/nope`, so the visitor gets a proper 404 and not a crash or a blank page.
20. What does the `key` prop do in a list, and what makes a good one?
   - My answer: React uses it to tell items apart between renders. It has to be different for each item and stable, like an id or a slug, or a string that never repeats (a tech name, a sort option). The array index is a last resort.
21. Why does `next/image` with `fill` stretch over the whole screen sometimes?
   - My answer: `fill` makes the image `position: absolute` and sized to its nearest positioned parent. If no parent has `position: relative` (or absolute), it falls back to something huge, like the page. The fix is a positioned parent with a size.
22. How do the gallery tiles keep their real proportions without stored width and height?
   - My answer: I give `Image` `width={0} height={0}` plus a `sizes` hint, and let the CSS do `width: 100%; height: auto`. The browser works out the height from the real image once it loads, and CSS `columns` gives the masonry layout.
23. What's the point of `@media (prefers-reduced-motion)` and my Settings switch?
   - My answer: Some people get dizzy or distracted by animation, and their system tells the browser so. I only run animations when they haven't asked for less, and the Settings switch lets visitors choose for themselves. The default follows their system.
24. Why did I lower `bodySizeLimit` to 4 MB?
   - My answer: Vercel limits the body of a request to a serverless function to about 4.5 MB. My form allowed 10 MB, so big drawings would work on my laptop and fail in production. 4 MB keeps me under the real limit.
25. Why work on a git branch for the desktop stage?
   - My answer: The live site deploys from `main`. On a branch I can break things freely, Vercel builds a separate preview address for it, and I merge only when it's good. If it goes badly, `main` is untouched.
26. What does a URL like `/films?open=trash,art&tag=birb` describe?
   - My answer: The whole desktop. The path is the window in front (Video Store). `?open=` lists the windows behind it, bottom to top (Trash, then Drawings). `?tag=birb` is the Drawings filter, kept only while Drawings is on screen. Nothing lives in React state, so Back, refresh and a shared link all show the same desktop.
27. Why did the page contents move into components like `ArtContent` and `FilmsContent`?
   - My answer: A window's content now has to show up on other routes too. Drawings must render on `/films` when it sits behind Video Store. Inside `app/art/page.tsx` it could only appear on `/art`. As a component, `WindowStack` can render it anywhere, and the page itself shrinks to one line.
28. What do `readDesk()` and `go()` in `lib/windows.ts` do?
   - My answer: `readDesk()` turns the current path and query into an object: which window is in front, which are behind, the tag and sort. `go()` takes that object and a destination and builds the next URL, moving the current window behind. Pages and links never build `?open=` by hand, so the rules live in one file.
29. Why does `readDesk()` throw away ids it doesn't know, like `?open=pizza`?
   - My answer: Same lesson as `?sort=banana`. Anyone can type anything in the address bar. `WINDOWS["pizza"]` is `undefined`, so drawing it would crash the page. I keep only ids from the allowed list and drop duplicates, plus a cap of 6 so nobody can open a hundred windows.
30. Why does `WindowStack` draw the windows behind first and the focused one last?
   - My answer: Later in the HTML paints on top when elements overlap. Drawing the `?open` list in order and the focused window last stacks them correctly. The CSS also gives `.mw[data-behind]` a lower `z-index` (9 instead of 10) to make it explicit.
31. What happens when I close the window in front, and when I close one behind?
   - My answer: Closing the front window brings forward the top one from `?open` (the last in the list). If nothing is behind, I go to `/desktop`. Closing a window behind just removes it from `?open` and keeps the same page. A detail window like `/art/12` closes back to its parent `/art`.
32. Why can't `DesktopIcons` get the query string the way pages do?
   - My answer: The icons live in `layout.tsx`, and layouts never receive `searchParams`. Only pages do. So `DeskLink` is a client component that reads the URL in the browser with `usePathname()` and `useSearchParams()`, then calls the same `readDesk()` and `go()` that `WindowStack` uses. (Since Stage 6, inside a `WindowStack` it takes the desk from context instead.)
33. Why is `DeskLink` wrapped in `<Suspense>`?
   - My answer: Next.js requires `useSearchParams()` to sit inside a Suspense boundary, because a page built ahead of time doesn't know the query string yet. Without it the build fails. The `fallback` is a plain link with no `?open=`, shown until the browser knows the URL.
34. How can `lib/windows.ts` run on the server and in the browser?
   - My answer: It only has plain functions and data, with no hooks, no `"use client"`, no database and no `window`. Server code imports it for metadata, and `WindowStack`, `DeskLink` and `DeskWindow` import it in the browser. Everyone computes the same URLs from the same rules.
35. Why did the windows pop again and lose their drag position on every navigation?
   - My answer: `/art` and `/films` are different pages, so Next.js throws away the old page's components and builds new ones, every `Window` included. Even `/art/12` to `/art/13` is a new page instance. A new component means `useState` starts from zero (drag offset lost), and the element is new, so the CSS `pop` animation runs again. Same idea as "a conditional unmounts its content".
36. How do drag positions survive the remount?
   - My answer: When a drag ends, `Window` saves `{ dx, dy }` to `sessionStorage` under its id (`mw-pos:art`). When a window appears, it reads that back. Same pattern as Settings with `localStorage`. `sessionStorage` forgets when the tab closes, so positions reset on a new visit.
37. Why is `lastSeen` declared outside the `Window` component?
   - My answer: State and refs inside a component die with it on remount. A variable at the top of the file belongs to the module and lives as long as the tab does. The cleanup writes "art-view left at this time". A new window with the same id that appears less than 1.5 s later knows it isn't really opening, sets `data-still`, and skips the pop.
38. Why `useLayoutEffect` and not `useEffect` for the no-pop check?
   - My answer: `useEffect` runs after the browser paints, so one frame of the pop would flash before I cancelled it. `useLayoutEffect` runs after React updates the page but before the paint, so the animation is turned off before anything shows. Same reason my `<head>` script applies effects before the first paint.
39. What is the `decided` ref in `Window` protecting against?
   - My answer: React Strict Mode, in dev only. It mounts a component, runs the cleanup, and mounts it again to catch bugs. My cleanup would write "left just now", and the second run would think the window was just on screen, so nothing would ever pop. A ref survives that double run, so the first decision sticks. A real remount gets a fresh ref.
40. Why does clicking a window behind bring it forward, but clicking a link inside it doesn't call the same code?
   - My answer: The window's `onClick` checks `closest("a, button, input, label, select, textarea")` and returns early for those. A link already builds its own URL with `go()`, which also brings that window forward. Without the check, the click would fire two navigations at once and they'd race.
41. Why did every window page render on each request after the desktop stage, and what changed?
   - My answer: Reading `searchParams` made every page dynamic, even Trash and Settings, because each one needed `?open=` to draw the windows behind. That was fine for real visitors but expensive under a bot crawl. In Stage 6 the browser reads `?open=` instead, so the pages are static again (`○`) and rebuilt at most hourly.
42. What's the weak spot of this design?
   - My answer: The windows aren't really kept alive. Every focus change rebuilds them, and I hide the signs: saved drag positions, no pop for recent windows. Scroll position inside a window still resets. Truly persistent windows would need parallel routes or a client-side window manager in the layout. That would be the hard refactor.
43. How did ~13K page views turn into ~790K function calls?
   - My answer: Every page was `ƒ`, so each request ran a function. `?open=` made thousands of unique URLs for a crawler to follow, and `next/link` prefetched 15–30 links on every page, each one another server render.
44. Why does `WindowStack` need `<Suspense>`, and what is its fallback?
   - My answer: `useSearchParams()` can't run while a page is prerendered, because there's no query string yet. Suspense shows the fallback until the browser takes over. The fallback is the stack for the path with no query string: just the focused window. That's the cached HTML.
45. Why do `ArtContent`, `FilmsContent` and `DiaryContent` take props instead of fetching?
   - My answer: They run in the browser now. Client components can't be `async` and shouldn't ship my Supabase client to every visitor. The server loads everything once in `getDeskData()` and passes it down.
46. Why `revalidatePath("/", "layout")` instead of `revalidatePath("/art")`?
   - My answer: Every page carries the drawings and posts, because any window can be open behind any page. Refreshing only `/art` would leave `/films?open=art` showing the old gallery for up to an hour.
47. Why did the Diary dates need `timeZone: "UTC"`?
   - My answer: `toLocaleDateString()` uses the machine's time zone. The server is UTC and my browser is UTC−6, so a late-night post could show different days. React compares the two renders and reports a hydration error.
48. Why does robots.txt block GPTBot but allow ChatGPT-User?
   - My answer: GPTBot collects pages to train models, which I don't want for my art. ChatGPT-User fetches a page when someone asks about it, like a recruiter pasting my link. For a portfolio, being readable matters more.
49. Why does a blog post's share image work for posts I haven't written yet?
   - My answer: Because the image is a route, not a file I make. `app/blog/[slug]/opengraph-image.tsx` reads the post by its slug and draws the card from the title and date, so any post that exists gets one. Next builds it at deploy time and again at most hourly (`revalidate = 3600`), and adds the `og:image` tag to the post page by itself.
50. Why are the fonts in `assets/og/` as `.ttf` files instead of coming from `next/font`?
   - My answer: `ImageResponse` doesn't run in a browser, so it can't use the CSS fonts `next/font` sets up. It needs the raw font file passed in, and only as `ttf`, `otf` or `woff`. So I keep copies (with their OFL licenses) in `assets/og/` and read them with `readFile`. And the Pixelify copy has to be the static one: the variable font from Google crashed the render.
51. The card showed "† read" with no arrow on the first render. What happened, and how is it fixed?
   - My answer: Pixelify has no `→` (or `†`). When a character is missing, `next/og` downloads a fallback font from the internet while it renders, and on the first render that hadn't finished, so the arrow was just missing. The fix is to only use characters the bundled fonts have: the `†` is drawn in Pirata One and the arrow became `»`. `fc-query` lists what a font contains.
