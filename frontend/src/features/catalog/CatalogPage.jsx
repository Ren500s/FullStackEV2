import { useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogProducts } from '../../data/publicProducts';
import ProductGrid from '../store/ProductGrid';

const categories = ['Todos', ...new Set(catalogProducts.map(product => product.categoria))];
export default function CatalogPage() {
  const [category, setCategory] = useState('Todos');
  const products = catalogProducts.filter(product => category === 'Todos' || product.categoria === category);
  return <main id="store-main" className="store-catalog py-5">
    <div className="container">
      <header className="text-center mb-4"><h1>Nuestros Productos</h1><p>Todo lo que necesitas para subir de nivel tu setup gamer.</p></header>
      <nav className="d-flex flex-wrap justify-content-center gap-2 mb-4" aria-label="Filtrar por categoría">
        {categories.map(name => <button key={name} className={`btn ${category === name ? 'btn-gamer' : 'btn-outline-gamer'}`} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}
      </nav>
      <p className="text-center">{products.length} productos</p>
      <ProductGrid products={products} />
      <div className="d-flex flex-wrap justify-content-center gap-4 mt-5"><Link to="/carrito">Ver carrito</Link><Link to="/">← Volver al inicio</Link></div>
    </div>
  </main>;
}
