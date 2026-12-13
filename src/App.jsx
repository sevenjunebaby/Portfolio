import React, { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import Header from "./components/Header";
import AboutMe from "./components/AboutMe";
import Portfolio from "./components/Portfolio";
import Contact from "./components/Contact";
import Projects from "./components/Projects";
import Background3D from "./three/Background3D";

// Moves the existing ambient background a few pixels against the cursor.
// Desktop only, rAF-throttled, and off when the user prefers reduced motion.
const useBackgroundParallax = () => {
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!mq.matches) return undefined;

    const root = document.documentElement;
    let frame = 0;
    let tx = 0;
    let ty = 0;

    const apply = () => {
      frame = 0;
      root.style.setProperty("--bg-x", `${tx.toFixed(1)}px`);
      root.style.setProperty("--bg-y", `${ty.toFixed(1)}px`);
    };
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * -28;
      ty = (e.clientY / window.innerHeight - 0.5) * -20;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
      root.style.removeProperty("--bg-x");
      root.style.removeProperty("--bg-y");
    };
  }, []);
};

const App = () => {
  useEffect(() => {
    const id = setTimeout(() => {
      window.scrollTo(0, 0);
    }, 100);
    return () => clearTimeout(id);
  }, []);

  useBackgroundParallax();

  return (
    <MotionConfig reducedMotion="user">
      <div>
        <title>Wissal Yahia</title>
        <Background3D />
        <Header />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <main className="px-4 py-6">
          <AboutMe />
          <Portfolio />
          <Projects />
          <Contact />
        </main>
      </div>
    </MotionConfig>
  );
};

export default App;
