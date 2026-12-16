import React from "react";
import { Reveal } from "../motion/Reveal";

/** Section heading block: eyebrow index, large title, optional lead and side copy. */
const SectionHead = ({ id, index, title, lead, aside, children }) => (
  <Reveal className={`section__head${aside ? " section__head--split" : ""}`}>
    <div>
      {index && (
        <p className="eyebrow" aria-hidden="true">
          {index}
        </p>
      )}
      <h2 id={`${id}-title`} className="section__title">
        {title}
      </h2>
      {lead && <p className="section__lead">{lead}</p>}
      {children}
    </div>
    {aside && <div className="section__aside">{aside}</div>}
  </Reveal>
);

export default SectionHead;
