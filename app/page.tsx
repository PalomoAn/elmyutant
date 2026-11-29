import WindowStack from "@/components/WindowStack";
import { getDeskData } from "@/lib/desk-data";

export const metadata = {
  title: { absolute: "elMyutant · Jose, freelance developer" },
  alternates: { canonical: "/" },
};

// Built once and served from the CDN; rebuilt at most once an hour
// (or right away when I publish from /admin). ?open= is read in the browser.
export const revalidate = 3600;

export default async function Home() {
  return <WindowStack data={await getDeskData()} />;
}
