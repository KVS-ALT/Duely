import { useEffect, useState } from "react";
import { Composition, continueRender, delayRender, staticFile, Still } from "remotion";
import { FPS, TOTAL_FRAMES } from "./beats";
import { ThumbA, ThumbAWide, ThumbB } from "./Thumbnail";
import { DuelyVideo } from "./Video";

// Load the design system fonts before any frame is drawn, so no frame renders with a fallback font.
const FONT_FILES = [
  ["Martian Mono", "MartianMono-800.woff2", "800"],
  ["IBM Plex Mono", "IBMPlexMono-400.woff2", "400"],
  ["IBM Plex Mono", "IBMPlexMono-500.woff2", "500"],
  ["IBM Plex Mono", "IBMPlexMono-600.woff2", "600"],
] as const;

function WithFonts({ children }: { children: React.ReactNode }) {
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    Promise.all(
      FONT_FILES.map(([family, file, weight]) => {
        const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, { weight });
        document.fonts.add(face);
        return face.load();
      }),
    ).then(() => continueRender(handle));
  }, [handle]);
  return <>{children}</>;
}

const LinkedIn = () => (
  <WithFonts>
    <DuelyVideo />
  </WithFonts>
);
const Readme = () => (
  <WithFonts>
    <DuelyVideo withMusic={false} />
  </WithFonts>
);

export function Root() {
  return (
    <>
      {/* 4:5 vertical, takes up the most room in the LinkedIn mobile feed. */}
      <Composition id="Duely" component={LinkedIn} width={1080} height={1350} fps={FPS} durationInFrames={TOTAL_FRAMES} />
      {/* 16:9, silent, for the GitHub README. */}
      <Composition id="DuelyReadme" component={Readme} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL_FRAMES} />
      {/* Custom LinkedIn video thumbnails, same 4:5 shape as the video. */}
      <Still id="ThumbA" component={() => <WithFonts><ThumbA /></WithFonts>} width={1080} height={1350} />
      <Still id="ThumbB" component={() => <WithFonts><ThumbB /></WithFonts>} width={1080} height={1350} />
      {/* GitHub social preview: 1280x640 is GitHub's recommended size. */}
      <Still id="ThumbAWide" component={() => <WithFonts><ThumbAWide /></WithFonts>} width={1280} height={640} />
    </>
  );
}
