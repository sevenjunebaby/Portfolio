import React, { useEffect, useState } from "react";
import { m } from "framer-motion";
import { PROFILE, SOCIALS } from "../data/content";
import MaskText from "../motion/MaskText";
import { EASE_OUT } from "../motion/tokens";
import { Download, GitHub } from "./Icons";

const enter = (delay) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: EASE_OUT, delay },
});

// Cycles through the focus areas; screen readers get the full list once.
const Rotator = ({ words }) => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % words.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [words.length]);

  return (
    <m.div className="rotator" {...enter(0.75)}>
      <span className="rotator__label">Focus</span>
      <span className="rotator__track">
        <span className="sr-only">{words.join(", ")}</span>
        <span className="rotator__word" key={words[index]} aria-hidden="true">
          {words[index]}
        </span>
      </span>
      <span className="rotator__ticks" aria-hidden="true">
        {words.map((w, i) => (
          <span key={w} className={`rotator__tick${i === index ? " is-active" : ""}`} />
        ))}
      </span>
    </m.div>
  );
};

const github = SOCIALS.find((s) => s.id === "github");

const Hero = () => (
  <section className="hero" aria-labelledby="hero-title">
    <div className="hero__glow" aria-hidden="true" />
    <div className="container hero__inner">
      <div className="hero__copy">
        <h1 id="hero-title" className="hero__title">
          <span className="hero__brand">
            <MaskText className="hero__word" text={PROFILE.firstName} trigger="mount" delay={0.1} />{" "}
            <MaskText className="hero__word" text={PROFILE.lastName} trigger="mount" delay={0.2} />
          </span>
          <m.span className="hero__subtitle" {...enter(0.4)}>
            {PROFILE.role}
          </m.span>
        </h1>
        <m.p className="hero__lead" {...enter(0.5)}>
          {PROFILE.lead}
        </m.p>
        <m.div className="hero__actions" {...enter(0.6)}>
          <a className="btn btn--primary" href={PROFILE.cv} target="_blank" rel="noopener noreferrer">
            Download CV
            <Download className="icon-down" />
            <span className="sr-only">(PDF, opens in a new tab)</span>
          </a>
          <a className="btn btn--ghost" href={github.href} target="_blank" rel="noopener noreferrer">
            <GitHub />
            GitHub
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </m.div>
        <Rotator words={PROFILE.focus} />
      </div>

      <m.figure
        className="hero__portrait"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.2 }}
      >
        <img
          src="/img/portrait-800.webp"
          srcSet="/img/portrait-480.webp 480w, /img/portrait-800.webp 800w"
          sizes="(max-width: 860px) 80vw, 460px"
          width="800"
          height="870"
          alt={`Portrait of ${PROFILE.name}`}
          fetchPriority="high"
          decoding="async"
        />
      </m.figure>
    </div>
  </section>
);

export default Hero;
