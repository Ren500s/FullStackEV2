import { KEYS, read, readRaw, writeBatch } from "./storage";
import { getCart } from "./cart";
import { cartTotal } from "./money";
import { normalizeFields, validateBuyer, ValidationError } from "./validation";
export async function placeOrder(values, expectedCart, expectedEmail) {
  const confirm = () => {
    const user = read(KEYS.user);
    if (!user?.correo || user.correo !== expectedEmail)
      throw new Error(
        "La sesión cambió. Revisa los datos del cliente antes de confirmar.",
      );
    const buyer = normalizeFields(values);
    buyer.correo = String(user.correo).trim().toLowerCase();
    const errors = validateBuyer(buyer);
    if (Object.keys(errors).length) throw new ValidationError(errors);
    if (readRaw(KEYS.cart) !== expectedCart)
      throw new Error(
        "El carrito cambió en otra pestaña. Revisa el resumen y confirma nuevamente.",
      );
    const products = getCart();
    if (!products.length) throw new Error("Tu carrito está vacío.");
    const orders = read(KEYS.orders, []);
    const ids = orders.map((order) => Number(order.id));
    if (ids.some((id) => !Number.isSafeInteger(id) || id < 1))
      throw new Error(
        "Hay una orden con un ID inválido. Revisa las órdenes guardadas antes de continuar.",
      );
    const id = ids.reduce((max, id) => Math.max(max, id), 0) + 1;
    if (!Number.isSafeInteger(id))
      throw new Error("No es posible generar otro número de orden.");
    const order = {
      id,
      cliente: [buyer.nombre, buyer.apellidos].filter(Boolean).join(" "),
      correo: buyer.correo,
      fecha: new Date().toLocaleString("es-CL"),
      productos: products.map(({ nombre, precio, cantidad }) => ({
        nombre,
        precio,
        cantidad,
      })),
      total: cartTotal(products),
      estado: "Pendiente",
      ...(buyer.direccion ? { direccion: buyer.direccion } : {}),
    };
    writeBatch([
      [KEYS.orders, [...orders, order]],
      [KEYS.cart, []],
    ]);
    return order;
  };
  // Serializa confirmaciones de pestañas del mismo origen cuando Web Locks está disponible.
  return navigator.locks
    ? navigator.locks.request("levelup-confirm-order", confirm)
    : confirm();
}
