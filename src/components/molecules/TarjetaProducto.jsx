import React from 'react';
import Boton from '../atoms/Boton';
import { FALLBACK_GAME_IMAGE, handleImageError } from '../../data/productosData';

const TarjetaProducto = ({ producto, agregarAlCarrito, verDetalle }) => {
  const formatPrecio = (precio) => {
    if (!precio && precio !== 0) return '$0';
    const soloNumeros = String(precio).replace(/\D/g, '');
    return `$${Number(soloNumeros || 0).toLocaleString('es-CL')}`;
  };

  const stockActual = producto.stock !== undefined ? Number(producto.stock) : 10;
  const sinStock = stockActual <= 0;
  const tituloJuego = producto.titulo || producto.nombre || 'Juego GamerZone';

  return (
    <article className="card-producto">
      <div>
        <div
          className="producto-img-container"
          onClick={() => verDetalle && verDetalle(producto)}
        >
          <img
            src={producto.imagen || FALLBACK_GAME_IMAGE}
            alt={tituloJuego}
            loading="lazy"
            onError={handleImageError}
          />
          {sinStock ? (
            <span className="producto-stock-badge agotado">Agotado</span>
          ) : stockActual <= 5 ? (
            <span className="producto-stock-badge bajo">¡Últimos {stockActual}!</span>
          ) : null}
        </div>

        <div className="producto-badges">
          {producto.categoria && (
            <span className="badge-categoria">{producto.categoria}</span>
          )}
          {producto.plataforma && (
            <span className="badge-plataforma">{producto.plataforma}</span>
          )}
        </div>

        <h4
          onClick={() => verDetalle && verDetalle(producto)}
          className="producto-titulo"
          title={tituloJuego}
        >
          {tituloJuego}
        </h4>
      </div>

      <div className="producto-footer">
        <p className="precio">{formatPrecio(producto.precio)}</p>

        <div className="producto-acciones">
          <Boton
            className="btn-primary"
            disabled={sinStock}
            onClick={() => !sinStock && agregarAlCarrito && agregarAlCarrito(producto)}
            style={
              sinStock
                ? { backgroundColor: '#64748b', borderColor: '#64748b', cursor: 'not-allowed', opacity: 0.75 }
                : undefined
            }
          >
            {sinStock ? 'Sin stock' : 'Añadir al carrito'}
          </Boton>

          {verDetalle && (
            <Boton
              type="button"
              className="btn-detalle-card"
              onClick={() => verDetalle(producto)}
            >
              Ver detalle 🔍
            </Boton>
          )}
        </div>
      </div>
    </article>
  );
};

export default TarjetaProducto;
