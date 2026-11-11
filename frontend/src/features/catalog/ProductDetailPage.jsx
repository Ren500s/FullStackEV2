import { Link, useParams } from 'react-router-dom';
import { publicProducts } from '../../data/publicProducts';
import ProductGrid from '../store/ProductGrid';

export default function ProductDetailPage() {
  const { id } = useParams();
  const product = publicProducts.find(item => item.id === id);
  return <main id="store-main" className="container py-5">
    <h1>{product ? 'Detalle del producto' : 'Producto no encontrado'}</h1>
    {product ? <ProductGrid products={[product]} /> : <p>El producto seleccionado no existe.</p>}
    <Link className="d-inline-block mt-4" to="/productos">Volver al catálogo</Link>
  </main>;
}
