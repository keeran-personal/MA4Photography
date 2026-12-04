import { useCallback, useEffect, useRef, useState } from "react";
import { PAGES } from "../lib/content.js";
import { useHash, useReveal } from "../lib/hooks.js";
import { useMedia } from "../lib/media.js";
import BookingModal from "./BookingModal.jsx";
import { Contact, Social } from "./Contact.jsx";
import FloatingButtons from "./FloatingButtons.jsx";
import Footer from "./Footer.jsx";
import Header from "./Header.jsx";
import Hero from "./Hero.jsx";
import { IconSprite } from "./Icons.jsx";
import Loader from "./Loader.jsx";
import Packages from "./Packages.jsx";
import Reviews from "./Reviews.jsx";
import ServicePage from "./ServicePage.jsx";
import Services from "./Services.jsx";

/* The public website. The address hash decides what shows: #outdoor, #wedding and so on open that
   service's page, while #services, #packages and the other section ids scroll to that part of the home page. */
export default function SiteApp() {
  const sectionHash = useHash();
  const pathKey = window.location.pathname.match(/^\/services\/([^/]+)\/?$/)?.[1];
  const hash = pathKey && Object.hasOwn(PAGES, pathKey) ? pathKey : sectionHash;
  const { media, markBroken } = useMedia();
  useReveal();

  const [menuOpen, setMenuOpen] = useState(false);
  const [booking, setBooking] = useState(null); // { id, pkg, look } while the booking window is open
  const bookingCount = useRef(0);

  const page = Object.hasOwn(PAGES, hash) ? PAGES[hash] : null;

  const openBooking = useCallback((start = {}) => {
    bookingCount.current += 1;
    setBooking({ id: bookingCount.current, pkg: start.pkg ?? null, look: start.look ?? null });
  }, []);

  const closeBooking = useCallback(() => setBooking(null), []);

  /* Escape closes the mobile menu. The booking window handles Escape itself so it can shut with its animation. */
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  /* Moving to a new address moves the page: a service page starts at the top, a section scrolls into view */
  useEffect(() => {
    setMenuOpen(false);
    if (Object.hasOwn(PAGES, hash)) {
      window.scrollTo(0, 0);
      return undefined;
    }
    const target = hash && document.getElementById(hash);
    if (target) {
      const timer = setTimeout(() => target.scrollIntoView(), 40);
      return () => clearTimeout(timer);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [hash]);

  /* A photo that fails to load is hidden rather than showing a broken icon */
  useEffect(() => {
    const hideBroken = (e) => {
      if (e.target.tagName === "IMG") e.target.style.display = "none";
    };
    document.addEventListener("error", hideBroken, true);
    return () => document.removeEventListener("error", hideBroken, true);
  }, []);

  return (
    <>
      <Loader />
      <IconSprite />
      <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} onBook={openBooking} onHero={page === null} />

      <main id="main" hidden={page !== null}>
        <Hero onBook={openBooking} />
        <Services />
        <Packages onBook={openBooking} />
        <Reviews />
        <Social />
        <Contact />
      </main>

      <div id="pg" hidden={page === null}>
        {page && <ServicePage pageKey={hash} media={media} onBook={openBooking} onBroken={markBroken} />}
      </div>

      {booking && <BookingModal key={booking.id} start={booking} onClose={closeBooking} />}
      <Footer />
      <FloatingButtons />
    </>
  );
}
