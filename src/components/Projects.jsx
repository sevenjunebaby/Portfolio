import React from "react";
import { PROJECTS, SOCIALS } from "../data/content";
import { Reveal, RevealGroup, RevealItem } from "../motion/Reveal";
import { ArrowUpRight } from "./Icons";
import ProjectGlyph from "./ProjectGlyph";
import SectionHead from "./SectionHead";

const github = SOCIALS.find((s) => s.id === "github");

const Projects = () => (
  <section id="projects" className="section" aria-labelledby="projects-title">
    <div className="container">
      <SectionHead
        id="projects"
        index="04"
        title="Self-driven modeling"
        lead="Projects in machine learning, deep learning, LLMs and data, each with its source code on GitHub."
      />

      <RevealGroup as="ul" className="projects" role="list">
        {PROJECTS.map((project) => (
          <RevealItem as="li" className="project-wrap" key={project.href}>
            <a className="project" href={project.href} target="_blank" rel="noopener noreferrer">
              <div className="project__art">
                <ProjectGlyph type={project.glyph} />
              </div>
              <div className="project__body">
                <h3 className="project__title">{project.title}</h3>
                <p className="project__summary">{project.summary}</p>
                <ul className="tags" aria-label="Topics">
                  {project.tags.map((tag) => (
                    <li className="tag" key={tag}>
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
              <span className="project__cta">
                View repository
                <ArrowUpRight />
                <span className="sr-only">(opens in a new tab)</span>
              </span>
            </a>
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal className="idea">
        <p className="idea__title">More on GitHub</p>
        <p className="idea__text">Every repository, notebook and experiment is public.</p>
        <a className="btn btn--ghost btn--sm" href={github.href} target="_blank" rel="noopener noreferrer">
          {github.handle}
          <ArrowUpRight />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </Reveal>
    </div>
  </section>
);

export default Projects;
