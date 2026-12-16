import React from "react";
import { PROFILE, SERVICES } from "../data/content";
import { RevealGroup, RevealItem } from "../motion/Reveal";
import SectionHead from "./SectionHead";

const About = () => (
  <section id="about" className="section" aria-labelledby="about-title">
    <div className="container">
      <SectionHead
        id="about"
        index="01"
        title="About"
        aside={<p className="section__body">{PROFILE.about}</p>}
      >
        <p className="section__lead section__lead--strong">
          Full-stack foundations, with a focus on intelligent, data-driven software.
        </p>
      </SectionHead>

      <h3 className="subhead">What I do</h3>
      <RevealGroup as="ul" className="services" role="list">
        {SERVICES.map((service, i) => (
          <RevealItem as="li" className="service" key={service.title}>
            <span className="service__index" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h4 className="service__title">{service.title}</h4>
            <p className="service__text">{service.text}</p>
            <ul className="tags" aria-label={`${service.title} keywords`}>
              {service.tags.map((tag) => (
                <li className="tag" key={tag}>
                  {tag}
                </li>
              ))}
            </ul>
          </RevealItem>
        ))}
      </RevealGroup>
    </div>
  </section>
);

export default About;
