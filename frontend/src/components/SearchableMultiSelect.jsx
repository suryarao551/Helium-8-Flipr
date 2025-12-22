import { useState } from "react";

export default function SearchableMultiSelect({
  options,
  placeholder,
  onChange
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState([]);

  const filtered = options.filter(
    (o) =>
      o.name.toLowerCase().includes(query.toLowerCase()) &&
      !selected.find((s) => s.name === o.name)
  );

  function add(option) {
    const updated = [...selected, option];
    setSelected(updated);
    onChange(updated);
    setQuery("");
  }

  function remove(name) {
    const updated = selected.filter((s) => s.name !== name);
    setSelected(updated);
    onChange(updated);
  }

  return (
    <div className="select-container">
      <div className="select-box" onClick={() => setOpen(!open)}>
        {selected.length === 0
          ? placeholder
          : `${selected.length} cities selected`}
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
                onClick={() => add(o)}
              >
                {o.name}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected chips */}
      <div className="chips">
        {selected.map((s) => (
          <span key={s.name} className="chip">
            {s.name}
            <button onClick={() => remove(s.name)}>×</button>
          </span>
        ))}
      </div>
    </div>
  );
}
