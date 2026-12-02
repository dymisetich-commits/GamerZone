import React, { useState } from 'react';
import PlantillaPrincipal from '../components/templates/PlantillaPrincipal';
import Boton from '../components/atoms/Boton';
import Input from '../components/atoms/Input';
import ModalNotificacion from '../components/molecules/ModalNotificacion';
import { FALLBACK_GAME_IMAGE, handleImageError } from '../data/productosData';

const DetalleProducto = ({ producto, alAgregarAlCarrito, volverAProductos }) => {
  const item = producto;

  const [cantidad, setCantidad] = useState(1);
  const [modalData, setModalData] = useState(null);

  if (!item) {
    return (
      <PlantillaPrincipal>
        <div role="alert" style={{ padding: '48px 20px', textAlign: 'center' }}>
          <h2>Producto no disponible</h2>
          <p>Selecciona un producto disponible en el catálogo del servidor.</p>
          <Boton type="button" onClick={volverAProductos}>Volver al catálogo</Boton>
        </div>
      </PlantillaPrincipal>
    );
  }

  const stockDisponible = Number(item.stock || 0);
  const sinStock = stockDisponible <= 0;

  const formatPrecio = (precio) => {
    if (!precio && precio !== 0) return '$0';
    const soloNumeros = String(precio).replace(/\D/g, '');
    return `$${Number(soloNumeros || 0).toLocaleString('es-CL')}`;
  };

  const handleCantidadChange = (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1) {
      setCantidad(Math.min(val, Math.max(1, stockDisponible)));
    }
  };

  const handleAgregar = () => {
    if (sinStock) return;
    if (alAgregarAlCarrito) {
      alAgregarAlCarrito(item, cantidad);
    }
    setModalData({
      titulo: '¡Producto Agregado!',
      mensaje: `Añadiste ${cantidad} unidad(es) de "${item.titulo || item.nombre}" al carrito de GamerZone.`
    });
  };

  const tituloMostrar = item.titulo || item.nombre || 'Producto Gamer';
  const categoriaMostrar = item.categoria || 'Videojuegos';
  const plataformaMostrar = item.plataforma || 'Multiplataforma';
  const descripcionMostrar = item.descripcion || '';

  return (
    <PlantillaPrincipal>
      <div style={{ padding: '32px 20px 60px 20px', minHeight: '80vh', backgroundColor: '#f8fafc' }}>
        <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
          {volverAProductos && (
            <div style={{ marginBottom: '20px', textAlign: 'left' }}>
              <Boton
                type="button"
                onClick={volverAProductos}
                style={{
                  cursor: 'pointer',
                  backgroundColor: '#0070f3',
                  color: '#ffffff',
                  border: 'none',
                  padding: '10px 22px',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  width: 'auto',
                  boxShadow: '0 4px 12px rgba(0, 112, 243, 0.3)'
                }}
              >
                ← Volver al catálogo
              </Boton>
            </div>
          )}

          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.08)',
              padding: '35px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: '35px',
              alignItems: 'center'
            }}
          >
            <div
              style={{
                backgroundColor: '#0f172a',
                padding: '16px',
                borderRadius: '12px',
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '300px',
                overflow: 'hidden'
              }}
            >
              <img
                src={item.imagen || FALLBACK_GAME_IMAGE}
                alt={tituloMostrar}
                onError={handleImageError}
                style={{ width: '100%', maxHeight: '340px', objectFit: 'cover', borderRadius: '8px' }}
              />
            </div>

            <div style={{ textAlign: 'left' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                <span className="badge-categoria">{categoriaMostrar}</span>
                <span className="badge-plataforma">{plataformaMostrar}</span>
              </div>

              <h1 style={{ color: '#0f172a', fontSize: '1.9rem', margin: '0 0 10px 0', fontWeight: '800', lineHeight: '1.2' }}>
                {tituloMostrar}
              </h1>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '18px', flexWrap: 'wrap' }}>
                <p style={{ fontSize: '1.9rem', fontWeight: '900', color: '#10b981', margin: 0 }}>
                  {formatPrecio(item.precio)}
                </p>
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    padding: '4px 12px',
                    borderRadius: '999px',
                    backgroundColor: sinStock ? '#fee2e2' : stockDisponible <= 5 ? '#fef3c7' : '#d1fae5',
                    color: sinStock ? '#b91c1c' : stockDisponible <= 5 ? '#b45309' : '#047857'
                  }}
                >
                  {sinStock ? 'Agotado' : `${stockDisponible} unidades disponibles`}
                </span>
              </div>

              <div style={{ marginBottom: '25px' }}>
                <h4 style={{ fontSize: '0.82rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                  Sobre este juego
                </h4>
                <p style={{ color: '#334155', lineHeight: '1.65', fontSize: '0.96rem', margin: 0 }}>
                  {descripcionMostrar}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', paddingTop: '14px', borderTop: '1px solid #f1f5f9' }}>
                <div>
                  <label htmlFor="cantidad" style={{ display: 'block', color: '#64748b', fontSize: '0.8rem', fontWeight: '600', marginBottom: '6px' }}>
                    Cantidad
                  </label>
                  <Input
                    type="number"
                    id="cantidad"
                    name="cantidad"
                    min="1"
                    max={Math.max(1, stockDisponible)}
                    value={cantidad}
                    disabled={sinStock}
                    onChange={handleCantidadChange}
                    style={{
                      width: '74px',
                      backgroundColor: '#ffffff',
                      color: '#0f172a',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: '8px',
                      padding: '10px',
                      fontSize: '1rem',
                      textAlign: 'center',
                      fontWeight: '600'
                    }}
                  />
                </div>

                <div style={{ flex: 1 }}>
                  <Boton
                    onClick={handleAgregar}
                    disabled={sinStock}
                    className="btn-primary"
                    style={{
                      width: '100%',
                      backgroundColor: sinStock ? '#64748b' : '#0070f3',
                      color: '#ffffff',
                      padding: '12px 24px',
                      fontSize: '1rem',
                      borderRadius: '8px',
                      fontWeight: '700',
                      cursor: sinStock ? 'not-allowed' : 'pointer',
                      boxShadow: sinStock ? 'none' : '0 4px 12px rgba(0, 112, 243, 0.25)'
                    }}
                  >
                    {sinStock ? 'Sin stock disponible' : 'Agregar al Carrito 🛒'}
                  </Boton>
                </div>
              </div>
            </div>
          </div>
        </div>

        {modalData && (
          <ModalNotificacion
            titulo={modalData.titulo}
            mensaje={modalData.mensaje}
            alCerrar={() => setModalData(null)}
          />
        )}
      </div>
    </PlantillaPrincipal>
  );
};

export default DetalleProducto;
