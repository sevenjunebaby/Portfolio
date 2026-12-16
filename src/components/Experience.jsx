import React from "react";
import { m } from "framer-motion";
import { TIMELINE } from "../data/content";
import { RevealGroup, RevealItem } from "../motion/Reveal";
import { EASE_IN_OUT, VIEWPORT } from "../motion/tokens";
import SectionHead from "./SectionHead";

const Experience = () => (
  <section id="experience" className="section" aria-labelledby="experience-title">
    <div className="container">
      <SectionHead id="experience" index="03" title="Experience & education" />

      <div className="timeline">
        <m.span
          className="timeline__rail"
          aria-hidden="true"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={VIEWPORT}
          transition={{ duration: 1.2, ease: EASE_IN_OUT }}
        />
        <RevealGroup as="ol" className="timeline__list" gap={0.14}>
          {TIMELINE.map((item) => (
            <RevealItem as="li" className="entry" key={item.org}>
              <span className="entry__dot" aria-hidden="true" />
              <div className="entry__logo">
                <img src={item.logo} alt="" width="48" height="48" loading="lazy" decoding="async" />
              </div>
              <div className="entry__main">
                <p className="entry__kind">{item.kind}</p>
                <h3 className="entry__org">{item.org}</h3>
                <p className="entry__role">
                  {item.title} <span aria-hidden="true">·</span> {item.detail}
                </p>
              </div>
              <p className="entry__date">
                <time dateTime={item.datetime[0]}>{item.start}</time>
                <span aria-hidden="true"> — </span>
                <span className="sr-only"> to </span>
                <time dateTime={item.datetime[1]}>{item.end}</time>
              </p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </div>
  </section>
);

export default Experience;
