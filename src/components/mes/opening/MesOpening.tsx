"use client";

import { useEffect, useRef, useState } from "react";
import "./mesOpening.css";
import {
  createMesOpeningFilm,
  type MesOpeningEdition,
  type MesOpeningFilm,
} from "./mesOpeningFilm";

interface MesOpeningProps {
  /** One entry per edition, 01 … 09 and finally X (see src/data/mesOpening.ts). */
  editions: MesOpeningEdition[];
  /** Line shown under the star once the film has played. */
  tagline?: string;
  /** Called each time the film finishes and the star is resting. */
  onDone?: () => void;
}

/**
 * Full-screen opening film for the MES page: "MES 01 → X". MES stays still
 * while the edition number rolls from 01 to X, with event photos inside the
 * letters. Then everything implodes into a pulsing star. It plays once on
 * load and again from "Replay the legacy". Scrolling on skips to the star,
 * and visitors who prefer reduced motion see the resting star only.
 */
export default function MesOpening({
  editions,
  tagline = "Everything that exists was once imagined.",
  onDone,
}: MesOpeningProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const filmRef = useRef<MesOpeningFilm | null>(null);
  const [awake, setAwake] = useState(false);
  const [canReplay, setCanReplay] = useState(false);
  const [still, setStill] = useState(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const canvas = canvasRef.current,
      section = sectionRef.current;
    if (!canvas || !section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setAwake(true);
      onDoneRef.current?.();
      return;
    }
    const film = createMesOpeningFilm(canvas, {
      editions,
      xMotif: "/mes/opening/x-motif.webp",
      fontUrl: "/mes/opening/archivo.woff2",
      onAwake: () => setAwake(true),
      onDone: () => {
        setCanReplay(true);
        onDoneRef.current?.();
      },
    });
    filmRef.current = film;
    film.play();

    // draw only while the section is on screen
    const io = new IntersectionObserver(([entry]) =>
      film.setVisible(entry.isIntersecting),
    );
    io.observe(section);
    // scrolling on during the film skips straight to the star
    const onScroll = () => {
      if (
        film.isPlaying() &&
        section.getBoundingClientRect().top < -window.innerHeight * 0.1
      )
        film.skip();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      film.destroy();
      filmRef.current = null;
    };
  }, [editions]);

  const replay = () => {
    const film = filmRef.current;
    if (!film) return;
    setAwake(false);
    setCanReplay(false);
    if (window.scrollY > 0) window.scrollTo({ top: 0 });
    film.play();
  };

  return (
    <section
      ref={sectionRef}
      className="mes-opening"
      style={{
        background:
          "linear-gradient(to bottom, #160000 0%, #160000 72%, rgba(22,0,0,0) 100%)",
      }}
      aria-label="MES 01 to X: ten editions of the Manipal Entrepreneurship Summit"
    >
      <canvas
        ref={canvasRef}
        className="mes-opening-canvas"
        aria-hidden="true"
      />

      {still && (
        <span
          aria-hidden="true"
          className="mes-opening-star"
          style={{
            boxShadow:
              "0 0 18px 8px rgba(255,214,150,.55), 0 0 120px 60px rgba(224,170,120,.14)",
          }}
        />
      )}

      <p
        className={`mes-opening-tagline${awake ? " is-awake" : ""}`}
      >
        {tagline}
      </p>

      {!still && (
        <button
          type="button"
          onClick={replay}
          className={`mes-opening-replay${canReplay ? " is-ready" : ""}`}
        >
          <svg
            viewBox="0 0 20 20"
            aria-hidden="true"
            className="mes-opening-replay-icon"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4.2 7.4A6.4 6.4 0 1 1 3.6 12" />
            <path d="M3.4 3.6v4.2h4.2" />
          </svg>
          Replay the legacy
        </button>
      )}
    </section>
  );
}
