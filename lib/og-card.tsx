import {ImageResponse} from "next/og";
import {readFile} from "node:fs/promises";
import {join} from "node:path";
import {SITE} from "@/lib/config";
import {Cat} from "@/lib/og-cat";

// The share-card design (1200x630) used by opengraph-image routes. Fonts are in assets/og
// (OFL licensed, copies of the site's Google fonts; next/og needs ttf/otf/woff files).

export const OG_SIZE = {width: 1200, height: 630};

const C = {
    ink: "#0b0610",
    panel: "#120a19",
    plum: "#3b1a4a",
    blood: "#b0123a",
    rose: "#ff5d8f",
    bone: "#eadfcb",
    muted: "#a79bb5",
};

const font = (file: string) => readFile(join(process.cwd(), "assets/og", file));

// same stars on every card, like the site background
const STARS = [
    [40, 60], [330, 40], [690, 40], [1050, 40], [1150, 60], [560, 170], [40, 300],
    [1170, 330], [400, 590], [700, 600], [1050, 590], [140, 610], [880, 300], [250, 520],
];

// long titles get smaller type so they still fit in three lines
function titleSize(title: string) {
    const n = title.length;
    if (n <= 28) return 84;
    if (n <= 48) return 70;
    if (n <= 72) return 58;
    return 48;
}

export type Card = {
    title: string;
    /** small line above the title, e.g. the post date */
    kicker?: string;
    /** label in the window's title bar */
    label?: string;
    /** path shown after the domain at the bottom, e.g. "/blog" */
    path?: string;
};

export async function shareCard({title, kicker = "", label = "Diary", path = "/blog"}: Card) {
    const [fell, pixel, pirata] = await Promise.all([
        font("IMFellEnglish-Regular.ttf"),
        font("PixelifySans-Regular.ttf"),
        font("PirataOne-Regular.ttf"),
    ]);
    const host = new URL(SITE.url).host.replace(/^www\./, "");
    const size = OG_SIZE;
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    position: "relative",
                    alignItems: "center",
                    justifyContent: "center",
                    background: `radial-gradient(circle at 85% 30%, ${C.plum} 0%, ${C.ink} 55%)`,
                }}
            >
                {STARS.map(([x, y], i) => (
                    <div
                        key={i}
                        style={{
                            position: "absolute", left: x, top: y, width: 3, height: 3,
                            borderRadius: 3, background: i % 4 === 0 ? C.rose : C.muted, opacity: 0.7,
                        }}
                    />
                ))}

                {/* the window */}
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        width: 1060,
                        height: 500,
                        background: C.panel,
                        border: `3px solid ${C.bone}`,
                        borderRadius: 8,
                        boxShadow: "8px 8px 0 #000",
                    }}
                >
                    {/* title bar: bone stripes with the label on a panel-coloured patch */}
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            height: 52,
                            position: "relative",
                            borderBottom: `3px solid ${C.bone}`,
                            backgroundImage: `repeating-linear-gradient(to bottom, ${C.bone} 0px, ${C.bone} 3px, transparent 3px, transparent 6px)`,
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                padding: "0 18px",
                                background: C.panel,
                                color: C.bone,
                                fontFamily: "Pixelify",
                                fontSize: 26,
                            }}
                        >
                            {label}
                        </div>
                        {/* close button, like the site's windows: bone-bordered box on the right */}
                        <div
                            style={{
                                display: "flex",
                                position: "absolute",
                                right: 16,
                                top: 4,
                                width: 34,
                                height: 34,
                                alignItems: "center",
                                justifyContent: "center",
                                background: C.panel,
                                border: `3px solid ${C.bone}`,
                                color: C.bone,
                                fontFamily: "Pixelify",
                                fontSize: 38,
                                lineHeight: 1,
                                paddingBottom: 6,
                            }}
                        >
                            x
                        </div>
                    </div>

                    {/* body */}
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            flexGrow: 1,
                            padding: "40px 56px 34px",
                        }}
                    >
                        <div style={{display: "flex", flexDirection: "column"}}>
                            <div style={{display: "flex", color: C.muted, fontFamily: "Pixelify", fontSize: 26}}>
                                {kicker}
                            </div>
                            <div
                                style={{
                                    display: "flex",
                                    marginTop: 18,
                                    color: C.bone,
                                    fontFamily: "Fell",
                                    fontSize: titleSize(title),
                                    lineHeight: 1.12,
                                    textShadow: `3px 3px 0 ${C.blood}`,
                                    maxHeight: 300,
                                    overflow: "hidden",
                                }}
                            >
                                {title}
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                fontFamily: "Pixelify",
                                fontSize: 26,
                                color: C.muted,
                            }}
                        >
                            <div style={{display: "flex", alignItems: "center"}}>
                                <div style={{display: "flex", color: C.rose, fontFamily: "Pirata", fontSize: 40, marginRight: 14}}>
                                    {SITE.name}
                                </div>
                                {`${host}${path}`}
                            </div>
                            <div style={{display: "flex", alignItems: "center", color: C.rose}}>
                                {/* † from Pirata: Pixelify has no dagger, and missing glyphs get fetched online */}
                                <span style={{fontFamily: "Pirata", fontSize: 34, marginRight: 10}}>†</span>
                                read »
                            </div>
                        </div>
                    </div>
                </div>
                <Cat x={900} edgeY={65} />
            </div>
        ),
        {
            ...size,
            fonts: [
                {name: "Fell", data: fell, style: "normal", weight: 400},
                {name: "Pixelify", data: pixel, style: "normal", weight: 400},
                {name: "Pirata", data: pirata, style: "normal", weight: 400},
            ],
        },
    );
}
