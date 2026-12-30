import { ImageResponse } from "next/og";

import { SITE_NAME, SITE_TITLE } from "@/lib/seo";

export const alt = `${SITE_NAME} — ${SITE_TITLE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: 80,
                    background: "#EDE9E6",
                    color: "#1c1917",
                }}
            >
                <div style={{ display: "flex", fontSize: 40 }}>{SITE_NAME}</div>
                <div style={{ display: "flex", fontSize: 88, lineHeight: 1.1, letterSpacing: -3 }}>
                    {SITE_TITLE}
                </div>
                <div style={{ display: "flex", fontSize: 31, color: "#57534e" }}>
                    One URL for your GitHub README or portfolio. No attribution required.
                </div>
            </div>
        ),
        size
    );
}
