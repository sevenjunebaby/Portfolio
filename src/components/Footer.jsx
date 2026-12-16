import React from "react";
import { NAV, PROFILE, SEVENJUNE, SOCIALS } from "../data/content";
import { ArrowUp, SOCIAL_ICONS } from "./Icons";

const Footer = () => (
  <footer className="site-footer">
    <div className="container">
      <div className="site-footer__grid">
        <div>
          <a href="#top" className="brand" aria-label={`${PROFILE.name}, back to top`}>
            <span className="brand__mark" aria-hidden="true">
              WY
            </span>
            <span className="brand__name">{PROFILE.name}</span>
          </a>
          <p className="site-footer__tagline">{PROFILE.role}</p>
          <p className="site-footer__owner">
            Owner of AI Agent{" "}
            <a href={SEVENJUNE.href} target="_blank" rel="noopener noreferrer">
              {SEVENJUNE.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>

        <nav className="site-footer__col" aria-label="Footer">
          <p className="site-footer__heading">Navigate</p>
          {NAV.map(({ id, label }) => (
            <a key={id} className="site-footer__link" href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>

        <div className="site-footer__col">
          <p className="site-footer__heading">Elsewhere</p>
          {SOCIALS.map((social) => {
            const Icon = SOCIAL_ICONS[social.id];
            return (
              <a key={social.id} className="site-footer__link" href={social.href} target="_blank" rel="noopener noreferrer">
                <Icon />
                {social.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            );
          })}
        </div>
      </div>

      <div className="site-footer__base">
        <p>
          © {new Date().getFullYear()} {PROFILE.name}. Made by @Me, thanks for visiting my portfolio{" "}
          <span className="heart" aria-label="love">
            ♡
          </span>
        </p>
        <a href="#top" className="site-footer__top">
          Back to top
          <ArrowUp size={16} />
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
