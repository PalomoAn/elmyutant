import WindowStack from "@/components/WindowStack";
import { windowMetadata } from "@/lib/windows";
import { getDeskData } from "@/lib/desk-data";

export const metadata = windowMetadata("trash");

// Built once and served from the CDN; rebuilt at most once an hour
// (or right away when I publish from /admin). ?open= is read in the browser.
export const revalidate = 3600;

export default async function TrashPage() {
  return <WindowStack data={await getDeskData()} />;
}
