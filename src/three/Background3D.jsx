import React, { useEffect, useRef, useState } from "react";

/**
 * Fixed WebGL layer behind the page content (above the existing CSS gradient).
 * The scene code is code-split and only fetched once the browser is idle after
 * the hero entrance, so it never delays first paint. Without WebGL the canvas
 * simply stays transparent and the original background shows as before.
 */
const Background3D = () => {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let destroy = null;
    let cancelled = false;

    const start = () => {
      import("./scene")
        .then(({ createScene }) => {
          if (cancelled || !canvasRef.current) return;
          destroy = createScene(canvasRef.current, { onReady: () => !cancelled && setReady(true) });
        })
        .catch(() => {});
    };

    const idle = typeof window.requestIdleCallback === "function";
    const handle = idle ? window.requestIdleCallback(start, { timeout: 1800 }) : window.setTimeout(start, 900);

    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      destroy?.();
    };
  }, []);

  return <canvas ref={canvasRef} className={`bg-3d${ready ? " is-ready" : ""}`} aria-hidden="true" />;
};

export default Background3D;
