"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Window from "@/components/Window";
import WelcomeContent from "@/components/WelcomeContent";
import WorkContent from "@/components/WorkContent";
import DiaryContent from "@/components/DiaryContent";
import ArtContent from "@/components/ArtContent";
import FilmsContent from "@/components/FilmsContent";
import FxOptions from "@/components/FxOptions";
import TrashContent from "@/components/TrashContent";
import { DeskContext } from "@/lib/desk-context";
import type { DeskData } from "@/lib/desk-data";
import { WINDOWS, closeBehindHref, closeFocusedHref, go, readDesk, type Desk, type WinId } from "@/lib/windows";

function Content({ id, desk, data }: { id: WinId; desk: Desk; data: DeskData }) {
  switch (id) {
    case "welcome": return <WelcomeContent desk={desk} />;
    case "work": return <WorkContent />;
    case "blog": return <DiaryContent desk={desk} posts={data.posts} />;
    case "art": return <ArtContent desk={desk} drawings={data.drawings} />;
    case "films": return <FilmsContent desk={desk} films={data.films} />;
    case "settings": return <FxOptions />;
    case "trash": return <TrashContent />;
  }
}

function AppWindow({ id, desk, data, focused }: { id: WinId; desk: Desk; data: DeskData; focused: boolean }) {
  const { title, width, x, y } = WINDOWS[id];
  return (
    <Window
      id={id}
      title={title}
      width={width}
      x={x}
      y={y}
      closeHref={focused ? closeFocusedHref(desk) : closeBehindHref(desk, id)}
      focusHref={focused ? undefined : go(desk, WINDOWS[id].route)}
    >
      <Content id={id} desk={desk} data={data} />
    </Window>
  );
}

type Props = { data: DeskData; children?: ReactNode };

function Stack({ desk, data, children }: Props & { desk: Desk }) {
  return (
    <DeskContext.Provider value={desk}>
      {desk.open.map((id) => (
        <AppWindow key={id} id={id} desk={desk} data={data} focused={false} />
      ))}
      {desk.current && <AppWindow key={desk.current} id={desk.current} desk={desk} data={data} focused />}
      {children}
    </DeskContext.Provider>
  );
}

// in the browser: the real desk, from the URL
function LiveStack({ path, data, children }: Props & { path: string }) {
  const sp = useSearchParams();
  return <Stack desk={readDesk(path, Object.fromEntries(sp))} data={data}>{children}</Stack>;
}

export default function WindowStack({ data, children }: Props) {
  const path = usePathname();
  return (
    // prerendered HTML has no query string: show just the window for this path
    <Suspense fallback={<Stack desk={readDesk(path, {})} data={data}>{children}</Stack>}>
      <LiveStack path={path} data={data}>{children}</LiveStack>
    </Suspense>
  );
}