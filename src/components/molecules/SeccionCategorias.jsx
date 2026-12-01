import React from 'react';
import { CATEGORIAS_JUEGOS } from '../../data/productosData';

const SeccionCategorias = ({
  productos = [],
  categoriaActiva = 'Todas',
  onSeleccionarCategoria,
  compacta = false
}) => {
  const contarPorCategoria = (nombreCat) => {
    if (nombreCat === 'Todas') return productos.length;
    return productos.filter(
      (p) => (p.categoria || '').toLowerCase().trim() === nombreCat.toLowerCase().trim()
    ).length;
  };

  return (
    <section
      id="seccion-categorias"
      className="seccion-categorias"
      style={{
        padding: compacta ? '10px 0 28px 0' : '12px 0 32px 0'
      }}
    >
      <div className="gz-section-header" style={{ marginBottom: '22px' }}>
        <span className="gz-section-kicker">EXPLORA POR GÉNERO</span>
        <h2 className="titulo-seccion" style={{ margin: '6px 0 8px 0' }}>
          Categorías GamerZone
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem', margin: 0 }}>
          Filtra al instante entre los {productos.length} títulos disponibles según tu estilo de juego favorito.
        </p>
      </div>

      <div className="grid-categorias">
        <button
          type="button"
          onClick={() => onSeleccionarCategoria && onSeleccionarCategoria('Todas')}
          className={`card-categoria ${categoriaActiva === 'Todas' ? 'activa' : ''}`}
          style={{ '--cat-accent': '#00d2ff' }}
        >
          <span className="cat-icono">🎮</span>
          <div className="cat-info">
            <span className="cat-nombre">Todas las Categorías</span>
            <span className="cat-contador">{contarPorCategoria('Todas')} juegos</span>
          </div>
        </button>

        {CATEGORIAS_JUEGOS.map((cat) => {
          const cantidad = contarPorCategoria(cat.nombre);
          const esActiva = categoriaActiva === cat.nombre;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSeleccionarCategoria && onSeleccionarCategoria(cat.nombre)}
              className={`card-categoria ${esActiva ? 'activa' : ''}`}
              style={{ '--cat-accent': cat.color }}
              title={cat.descripcion}
            >
              <span className="cat-icono">{cat.icono}</span>
              <div className="cat-info">
                <span className="cat-nombre">{cat.nombre}</span>
                <span className="cat-contador">
                  {cantidad} {cantidad === 1 ? 'juego' : 'juegos'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default SeccionCategorias;
