import React, { useCallback, useEffect, useState } from "react";
import { m } from "framer-motion";
import { NAV, PROFILE } from "../data/content";
import { setTheme, useTheme } from "../theme/theme";
import { EASE_OUT } from "../motion/tokens";
import { Close, Menu, Moon, Sun } from "./Icons";

// Section currently under the reading line (rAF-throttled, state only changes on change).
const useActiveSection = () => {
  const [active, setActive] = useState(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      let current = null;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        current = NAV[NAV.length - 1].id;
      } else {
        const line = window.innerHeight * 0.35;
        for (const { id } of NAV) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= line) current = id;
        }
      }
      setActive((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return active;
};

const useScrolled = (threshold = 8) => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
};

const ThemeToggle = () => {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      data-mode={theme}
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      <Sun className="theme-toggle__sun" />
      <Moon className="theme-toggle__moon" />
    </button>
  );
};

const NavLinks = ({ active, onNavigate }) =>
  NAV.map(({ id, label }) => (
    <a
      key={id}
      href={`#${id}`}
      className="nav-link"
      aria-current={active === id ? "true" : undefined}
      onClick={onNavigate}
    >
      {label}
    </a>
  ));

const Header = () => {
  const active = useActiveSection();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth > 960 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <m.header
      className={`site-header${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE_OUT }}
    >
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <div className="site-header__bar container">
        <a href="#top" className="brand" aria-label={`${PROFILE.name}, back to top`} onClick={close}>
          <span className="brand__mark" aria-hidden="true">
            WY
          </span>
          <span className="brand__name">{PROFILE.name}</span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <NavLinks active={active} />
        </nav>

        <div className="site-header__tools">
          <ThemeToggle />
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        <nav className="mobile-menu__nav container" aria-label="Primary mobile">
          <NavLinks active={active} onNavigate={close} />
        </nav>
      </div>
    </m.header>
  );
};

export default Header;
