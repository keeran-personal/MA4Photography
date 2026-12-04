import { Fragment } from "react";
import { PAGES, SLOT_BY_KEY } from "../lib/content.js";
import { itemsFor } from "../lib/media.js";

/* A service's own page: its photos or videos from the admin panel, then any look cards.
   Until the studio uploads media, the gallery stays empty. A file that fails to load is dropped. */
export default function ServicePage({ pageKey, media, onBook, onBroken }) {
  const page = PAGES[pageKey];
  const slot = page.slot ? SLOT_BY_KEY[page.slot] : null;
  const uploads = slot ? itemsFor(media, page.slot) : [];
  const isVideo = slot?.type === "video";

  return (
    <div className="wrap">
      <div className="back">
        <a href="/#services" className="btn lt">
          ← Back
        </a>
      </div>
      <span className="tag">{page.sub}</span>
      <h1>{page.title}</h1>

      {uploads.length > 0 ? (
        <>
          <h3 className="gt">
            {slot.icon} {slot.label}
          </h3>
          <div className={`igrid${isVideo ? " vgrid" : ""}${!isVideo && uploads.length === 1 ? " feature" : ""}`}>
            {uploads.map((m, i) => (
              <div key={m.id} className={`media-tile${isVideo ? " video" : ""} rv`} style={{ "--d": `${(i % 4) * 0.08}s` }}>
                {m.type === "video" ? (
                  /* Browser-local video; playback is controlled by the visitor. */
                  <video src={m.url} controls playsInline preload="metadata" onError={() => onBroken(m.id)} />
                ) : (
                  <img loading="lazy" src={m.url} alt={`${slot.label} photo`} onError={() => onBroken(m.id)} />
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="page-empty">{page.emptyText}</p>
      )}

      {page.groups.map((group) => (
        <Fragment key={group.title}>
          <h3 className="gt">
            {group.icon} {group.title}
          </h3>
          <div className="igrid">
            {group.items.map((item, i) => (
              <button
                key={item.name}
                className="ic ph rv"
                type="button"
                style={{ "--d": `${(i % 4) * 0.08}s` }}
                onClick={() => onBook({ look: `${item.name} (${page.title})` })}
              >
                <img loading="lazy" src={item.img} alt={item.name} />
                <b>{item.name}</b>
              </button>
            ))}
          </div>
        </Fragment>
      ))}

      <button className="btn page-book" type="button" onClick={() => onBook()}>
        Book Your Event →
      </button>
    </div>
  );
}
