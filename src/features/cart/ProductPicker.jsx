import { useState } from "react";
import FormField from "../../components/FormField";
import { KEYS } from "../../services/storage";
import { useStored } from "../../services/useStored";
import { money } from "../../services/money";
export default function ProductPicker({ onAdd }) {
  const { value: products } = useStored(KEYS.products, []);
  const [selected, setSelected] = useState("");
  const [quantity, setQuantity] = useState("1");
  return (
    <details className="gamer-panel mt-4">
      <summary className="h5 mb-0">Agregar productos</summary>
      <p className="muted mt-3">
        Selecciona productos del registro administrativo o continúa en el
        catálogo original.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const product = products[Number(selected)];
          if (selected !== "" && product) onAdd(product, Number(quantity));
        }}
      >
        <div className="row g-3">
          <div className="col-md-8">
            <label className="form-label" htmlFor="cart-product">
              Producto
            </label>
            <select
              id="cart-product"
              className="form-select"
              value={selected}
              onChange={(event) => setSelected(event.target.value)}
              required
            >
              <option value="">Seleccione un producto</option>
              {products.map((product, index) => (
                <option key={index} value={index}>
                  {product.nombre} · {money(product.precio)}
                </option>
              ))}
            </select>
          </div>
          <FormField
            className="col-md-4"
            name="add-quantity"
            label="Cantidad"
            type="number"
            min="1"
            step="1"
            required
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
          />
        </div>
        <button
          className="btn btn-outline-gamer mt-3"
          disabled={selected === ""}
          type="submit"
        >
          Agregar al carrito
        </button>
        {!products.length && (
          <p className="mt-3">No hay productos registrados.</p>
        )}
      </form>
    </details>
  );
}
