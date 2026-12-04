import { plural } from "../lib/format.js";
import VideoThumbnail from "./VideoThumbnail.jsx";

const MAX_PREVIEW = 4;

/* One category on the dashboard. The whole row is a link to that category's own page. */
export default function CategoryRow({ slot, items }) {
  const isVideo = slot.type === "video";
  const shown = (items ?? []).filter((item) => !item.missing);
  const count = items === null ? "Loading…" : plural(items.length, isVideo ? ["video", "videos"] : ["photo", "photos"]);

  return (
    <a className="cat-row" href={`#${slot.key}`}>
      <span className="slot-ico" aria-hidden="true">
        {slot.icon}
      </span>
      <span className="cat-row-title">
        <h2>{slot.label}</h2>
        <span className="cat-row-count">
          {count} · shows in the {slot.card} gallery
        </span>
      </span>
      <span className="cat-go">Open</span>

      {items !== null && (
        <span className="cat-prev" aria-hidden="true">
          {shown.length === 0 && <span className="cat-none">Nothing added yet</span>}
          {shown.slice(0, MAX_PREVIEW).map((item) =>
            isVideo ? (
              <span className="cat-chip vid" key={item.id}>
                <VideoThumbnail item={item} />
              </span>
            ) : (
              <span className="cat-chip" key={item.id}>
                <img src={item.url} alt="" loading="lazy" />
              </span>
            )
          )}
          {shown.length > MAX_PREVIEW && <span className="cat-more">+{shown.length - MAX_PREVIEW}</span>}
        </span>
      )}
    </a>
  );
}
