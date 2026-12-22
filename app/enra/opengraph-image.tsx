import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Enra — Find your next show. Remember every night.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const screen = await readFile(
    join(process.cwd(), "public/enra/screens/journey.png"),
  );
  const src = `data:image/png;base64,${screen.toString("base64")}`;
  const mark = await readFile(
    join(process.cwd(), "public/enra/brand/wordmark-afterglow.svg"),
  );
  const wordmark = `data:image/svg+xml;base64,${mark.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#101114",
          color: "#F5F3EF",
          padding: "72px 80px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -160,
            width: 760,
            height: 760,
            borderRadius: 760,
            background:
              "radial-gradient(circle, rgba(182,156,255,0.32) 0%, rgba(16,17,20,0) 70%)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", width: 640 }}>
          <img src={wordmark} width={260} height={80} alt="" />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: 22,
              color: "#F5F3EF",
              letterSpacing: 1,
              marginTop: 22,
            }}
          >
            <div
              style={{
                width: 56,
                height: 2,
                marginRight: 16,
                background: "linear-gradient(90deg, rgba(145,71,239,0), #9147EF, #E7DBFF)",
              }}
            />
            Your life in live music
          </div>
          <div
            style={{
              fontSize: 60,
              fontWeight: 700,
              lineHeight: 1.1,
              marginTop: 48,
              letterSpacing: -1.5,
            }}
          >
            Find your next show. Remember every night.
          </div>
          <div style={{ fontSize: 26, color: "#A0A4B1", marginTop: 28 }}>
            Coming soon to iOS and Android
          </div>
        </div>
        <img
          src={src}
          width={300}
          height={649}
          alt=""
          style={{
            position: "absolute",
            right: 110,
            top: 70,
            borderRadius: 40,
            border: "6px solid #242730",
          }}
        />
      </div>
    ),
    size,
  );
}
