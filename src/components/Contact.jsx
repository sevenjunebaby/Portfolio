import React, { useEffect, useRef, useState } from "react";
import { PROFILE, SOCIALS } from "../data/content";
import { Reveal, RevealGroup, RevealItem } from "../motion/Reveal";
import { ArrowRight, ArrowUpRight, Check, Copy, SOCIAL_ICONS } from "./Icons";
import SectionHead from "./SectionHead";

const CopyEmail = () => {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <button type="button" className="btn btn--ghost copy-btn" onClick={copy} data-copied={copied || undefined}>
      {copied ? <Check /> : <Copy />}
      <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
    </button>
  );
};

const Contact = () => (
  <section id="contact" className="section contact" aria-labelledby="contact-title">
    <div className="contact__glow" aria-hidden="true" />
    <div className="container">
      <SectionHead
        id="contact"
        index="06"
        title="Connect"
        lead="Open to opportunities, collaborations and conversations about software, AI and data."
      />

      <Reveal className="contact__mail">
        <a className="contact__email" href={`mailto:${PROFILE.email}`}>
          {PROFILE.email}
        </a>
        <div className="contact__actions">
          <a className="btn btn--primary" href={`mailto:${PROFILE.email}`}>
            Send an email
            <ArrowRight className="icon-arrow" />
          </a>
          <CopyEmail />
        </div>
      </Reveal>

      <RevealGroup as="ul" className="socials" role="list" gap={0.06}>
        {SOCIALS.map((social) => {
          const Icon = SOCIAL_ICONS[social.id];
          return (
            <RevealItem as="li" key={social.id}>
              <a className="social" href={social.href} target="_blank" rel="noopener noreferrer">
                <span className="social__icon">
                  <Icon />
                </span>
                <span className="social__text">
                  <span className="social__label">{social.label}</span>
                  <span className="social__handle">{social.handle}</span>
                </span>
                <ArrowUpRight className="social__arrow" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </RevealItem>
          );
        })}
      </RevealGroup>
    </div>
  </section>
);

export default Contact;
