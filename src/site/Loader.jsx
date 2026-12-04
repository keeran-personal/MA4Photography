import { useEffect, useState } from "react";
import { LOGO } from "../lib/format.js";

const MIN_MS = 1400; // the animation always plays for at least this long
const MAX_MS = 4000; // and never holds the page for longer than this

/* Logo and name while the page loads, then the screen fades away */
export default function Loader() {
  const [phase, setPhase] = useState("show"); // show -> hide -> gone

  useEffect(() => {
    const start = performance.now();
    const timers = [];
    let finished = false;
    document.body.classList.add("no-scroll");

    const finish = () => {
      if (finished) return;
      finished = true;
      const wait = Math.max(0, MIN_MS - (performance.now() - start));
      timers.push(
        setTimeout(() => {
          setPhase("hide");
          document.body.classList.remove("no-scroll");
          timers.push(setTimeout(() => setPhase("gone"), 700));
        }, wait)
      );
    };

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish);
    timers.push(setTimeout(finish, MAX_MS));

    return () => {
      window.removeEventListener("load", finish);
      timers.forEach((t) => clearTimeout(t));
      document.body.classList.remove("no-scroll");
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div className={`loader${phase === "hide" ? " ld-hide" : ""}`} role="status" aria-label="Loading MA4 Photography">
      <div className="ld-in" aria-hidden="true">
        <div className="ld-logo-wrap">
          <div className="ld-logo">
            <img src={LOGO} alt="" />
          </div>
        </div>
        <p className="ld-name">
          <span>MA4</span>
          <span className="pk">Photography</span>
        </p>
        <p className="ld-tag">OUTDOOR. WEDDING. MODEL. CANDID.</p>
        <div className="ld-bar">
          <i></i>
        </div>
      </div>
    </div>
  );
}
