import { useEffect, useRef, useState } from "react";
import books from "./content/books.json";

export default function Shelf() {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    const update = () =>
      setEdge({
        start: el.scrollLeft <= 4,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const step = (dir) =>
    track.current.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="shelf">
      <p className="muted">A few I keep coming back to.</p>
      <div className={`shelf-frame${edge.end ? "" : " fade-end"}${edge.start ? "" : " fade-start"}`}>
        <ul className="shelf-track" ref={track} aria-label="Favourite books">
          {books.map((b) => (
            <li className="book" key={b.title}>
              <img src={b.cover} alt={`${b.title} by ${b.author}`} loading="lazy" width="180" height="270" />
              <span className="book-title">{b.title}</span>
              <span className="book-author muted">{b.author}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="shelf-nav">
        <button type="button" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous books">←</button>
        <button type="button" onClick={() => step(1)} disabled={edge.end} aria-label="Next books">→</button>
      </div>
    </div>
  );
}
