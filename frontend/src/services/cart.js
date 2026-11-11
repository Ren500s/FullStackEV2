import { KEYS, read, write } from "./storage";
import { cartTotal } from "./money";
export function normalizeCart(items) {
  const result = [];
  for (const item of items) {
    const quantity = item.cantidad ?? 1;
    if (
      typeof item.nombre !== "string" ||
      !item.nombre.trim() ||
      !Number.isFinite(item.precio) ||
      item.precio < 0 ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    )
      throw new Error(
        "El carrito contiene un producto o cantidad inválidos. No se modificaron los datos guardados.",
      );
    const existing = result.find((product) => product.nombre === item.nombre);
    if (existing) {
      existing.cantidad += quantity;
      if (!Number.isSafeInteger(existing.cantidad))
        throw new Error("La cantidad del producto es demasiado grande.");
    } else result.push({ ...item, cantidad: quantity });
  }
  cartTotal(result);
  return result;
}
export function getCart() {
  return normalizeCart(read(KEYS.cart, []));
}
export function addToCart(product, quantity = 1) {
  if (!Number.isSafeInteger(quantity) || quantity < 1)
    throw new Error("La cantidad debe ser un entero mayor a 0.");
  const items = getCart();
  items.push({
    nombre: product.nombre,
    precio: product.precio,
    cantidad: quantity,
  });
  write(KEYS.cart, normalizeCart(items));
}
export function updateQuantity(name, quantity) {
  if (!Number.isSafeInteger(quantity) || quantity < 0)
    throw new Error("La cantidad debe ser un entero igual o mayor a 0.");
  const items = getCart()
    .map((item) =>
      item.nombre === name ? { ...item, cantidad: quantity } : item,
    )
    .filter((item) => item.cantidad > 0);
  write(KEYS.cart, normalizeCart(items));
}
export function removeFromCart(name) {
  write(
    KEYS.cart,
    getCart().filter((item) => item.nombre !== name),
  );
}
export function clearCart() {
  write(KEYS.cart, []);
}
