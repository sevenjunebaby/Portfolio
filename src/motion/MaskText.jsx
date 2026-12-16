import React from "react";
import { m } from "framer-motion";
import { EASE_OUT, VIEWPORT } from "./tokens";

const lineVariants = {
  hidden: { y: "110%" },
  visible: (delay = 0) => ({ y: "0%", transition: { duration: 0.9, ease: EASE_OUT, delay } }),
};

/**
 * Masked text reveal: the text rises out of a clip mask as a single run,
 * so kerning and letter-spacing render exactly as in plain text.
 * trigger="mount" plays on load (hero), "view" plays when scrolled into view.
 */
const MaskText = ({ as = "span", text, className, delay = 0, trigger = "view", ...rest }) => {
  const Tag = m[as];
  const play =
    trigger === "mount"
      ? { initial: "hidden", animate: "visible" }
      : { initial: "hidden", whileInView: "visible", viewport: VIEWPORT };

  return (
    <Tag className={className} {...play} {...rest}>
      <span className="mask-line">
        <m.span className="mask-inner" variants={lineVariants} custom={delay}>
          {text}
        </m.span>
      </span>
    </Tag>
  );
};

export default MaskText;
