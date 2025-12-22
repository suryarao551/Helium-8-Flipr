import { useState } from "react";

export default function SearchableSelect({ options, placeholder, onSelect }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  const filtered = options.filter((o) =>
    o.name.toLowerCase().includes(query.toLowerCase())
  );

  function choose(option) {
    setSelected(option);
    setOpen(false);
    setQuery("");
    onSelect(option);
  }

  return (
    <div className="select-container">
      <div className="select-box" onClick={() => setOpen(!open)}>
        {selected ? selected.name : placeholder}
        <span className="arrow">▾</span>
      </div>

      {open && (
        <div className="dropdown">
          <input
            className="search"
            placeholder="Search city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <div className="options">
            {filtered.map((o) => (
              <div
                key={o.name}
                className="option"
                onClick={() => choose(o)}
              >
                {o.name}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
