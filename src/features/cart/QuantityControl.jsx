import { useState } from "react";
export default function QuantityControl({ item, onChange }) {
  const [draft, setDraft] = useState(String(item.cantidad));
  return (
    <div className="cantidad">
      <span>Cantidad:</span>
      <button
        className="btn btn-outline-gamer"
        type="button"
        aria-label={`Disminuir ${item.nombre}`}
        onClick={() => onChange(item.cantidad - 1)}
      >
        −
      </button>
      <input
        className="form-control"
        aria-label={`Cantidad de ${item.nombre}`}
        type="number"
        min="1"
        step="1"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          const quantity = Number(draft);
          if (draft.trim() && Number.isSafeInteger(quantity) && quantity > 0)
            onChange(quantity);
          setDraft(String(item.cantidad));
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
      />
      <button
        className="btn btn-outline-gamer"
        type="button"
        aria-label={`Aumentar ${item.nombre}`}
        onClick={() => onChange(item.cantidad + 1)}
      >
        +
      </button>
    </div>
  );
}
