import { useEffect, useRef } from "react";
import { HERO_VIDEO } from "../lib/content.js";

export default function Hero({ onBook }) {
  const videoRef = useRef(null);

  /* The background video starts as soon as the page opens. Browsers only allow autoplay while a video is muted,
     so it is muted here too. If a browser still blocks it (iPhone low power mode, for example), it starts on the
     visitor's first touch, click, key press or scroll. */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    video.muted = true;

    const startOnFirstTouch = () => {
      const retry = () => video.play().catch(() => {});
      ["pointerdown", "touchstart", "keydown", "scroll"].forEach((name) =>
        window.addEventListener(name, retry, { once: true, passive: true })
      );
    };
    video.play().catch(startOnFirstTouch);

    return () => video.pause();
  }, []);

  return (
    <section id="hero">
      <div className="sl" aria-hidden="true">
        <video
          ref={videoRef}
          className="hero-video"
          src={HERO_VIDEO.src}
          poster={HERO_VIDEO.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
      </div>

      <div className="wrap hc">
        <small>Welcome to Our ✦</small>
        <h1>
          MA4
          <br />
          <span className="hero-band">Photography.</span>
        </h1>
        <p className="tg">OUTDOOR. WEDDING. MODEL. CANDID.</p>
        <button className="btn hero-btn" type="button" onClick={() => onBook()}>
          Book Your Event →
        </button>
      </div>

      <div className="bd">
        <svg viewBox="0 0 120 120">
          <defs>
            <path id="c" d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0" />
          </defs>
          <text textLength="290">
            <textPath href="#c">{" CAPTURING MOMENTS ✦ CREATING MEMORIES ✦ "}</textPath>
          </text>
        </svg>
        <span>MA4</span>
      </div>
    </section>
  );
}
