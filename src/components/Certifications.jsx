import React from "react";
import { CERTIFICATIONS } from "../data/content";
import { RevealGroup, RevealItem } from "../motion/Reveal";
import { FileIcon } from "./Icons";
import SectionHead from "./SectionHead";

const Certifications = () => (
  <section id="certifications" className="section" aria-labelledby="certifications-title">
    <div className="container">
      <SectionHead
        id="certifications"
        index="05"
        title="Certifications"
        lead="Courses and workshops in generative AI, responsible AI, NLP and machine learning."
      />

      <RevealGroup as="ul" className="certs" role="list" gap={0.06}>
        {CERTIFICATIONS.map((cert) => (
          <RevealItem as="li" key={cert.href}>
            <a className="cert" href={cert.href} target="_blank" rel="noopener noreferrer">
              <span className="cert__cover">
                <img src={cert.cover} alt="" width="640" height="440" loading="lazy" decoding="async" />
              </span>
              <span className="cert__title">{cert.title}</span>
              <span className="cert__info">
                <FileIcon size={16} />
                {cert.issuer} · {cert.date}
              </span>
              <span className="cert__open">
                Open PDF<span className="sr-only"> (opens in a new tab)</span>
              </span>
            </a>
          </RevealItem>
        ))}
      </RevealGroup>
    </div>
  </section>
);

export default Certifications;
