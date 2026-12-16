import React from "react";
import { COMPETENCIES, STACK } from "../data/content";
import { Reveal, RevealGroup, RevealItem } from "../motion/Reveal";
import SectionHead from "./SectionHead";

const Skills = () => (
  <section id="skills" className="section" aria-labelledby="skills-title">
    <div className="container">
      <SectionHead
        id="skills"
        index="02"
        title="Skills & stack"
        lead="The languages, frameworks and libraries I build with, from model training to production APIs."
      />

      <RevealGroup as="ul" className="stack" role="list" gap={0.05}>
        {STACK.map((tech) => (
          <RevealItem as="li" className="stack__item" key={tech.name}>
            <span className="stack__logo">
              <img src={tech.logo} alt="" width="40" height="40" loading="lazy" decoding="async" />
            </span>
            <span className="stack__text">
              <span className="stack__name">{tech.name}</span>
              <span className="stack__kind">{tech.kind}</span>
            </span>
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal className="competencies">
        <h3 className="subhead">Areas of competence</h3>
        <ul className="tags tags--lg">
          {COMPETENCIES.map((item) => (
            <li className="tag" key={item}>
              {item}
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  </section>
);

export default Skills;
