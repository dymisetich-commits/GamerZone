import React, { useState } from 'react';
import ModalConfirmarDireccion from '../molecules/ModalConfirmarDireccion';
import ModalAuthRequerido from '../molecules/ModalAuthRequerido';
import ModalBoleta from '../molecules/ModalBoleta';
import { FALLBACK_GAME_IMAGE, handleImageError } from '../../data/productosData';
import { apiBoletas, obtenerToken } from '../../services/api';

const generarNumeroBoleta = () => Math.floor(100000 + Math.random() * 900000);

const Carrito = ({
  carrito,
  cerrarCarrito,
  eliminarDelCarrito,
  actualizarCantidad,
  usuario,
  irALogin,
  irARegistro,
  vaciarCarrito,
  onCompraCompletada
}) => {
  const [mostrarModalAuth, setMostrarModalAuth] = useState(false);
  const [mostrarConfirmarDireccion, setMostrarConfirmarDireccion] = useState(false);
  const [ordenEmitida, setOrdenEmitida] = useState(null);

  const parsePrecio = (precioStr) => {
    if (typeof precioStr === 'number') return precioStr;
    return parseInt(String(precioStr || 0).replace(/[^0-9]/g, ''), 10) || 0;
  };

  const total = carrito.reduce((acc, producto) => {
    return acc + parsePrecio(producto.precio) * (producto.cantidad || 1);
  }, 0);

  const handleFinalizarCompra = () => {
    if (carrito.length === 0) return;

    if (!usuario) {
      setMostrarModalAuth(true);
      return;
    }

    setMostrarConfirmarDireccion(true);
  };

  const handleIrALogin = () => {
    setMostrarModalAuth(false);
    cerrarCarrito();
    if (irALogin) irALogin();
  };

  const handleIrARegistro = () => {
    setMostrarModalAuth(false);
    cerrarCarrito();
    if (irARegistro) irARegistro();
  };

  const handleConfirmarPedido = async (datosEntrega) => {
    setMostrarConfirmarDireccion(false);

    if (obtenerToken()) {
      try {
        const itemsApi = carrito.map((item) => ({
          productoId: item.id,
          cantidad: item.cantidad || 1
        }));
        const ordenBackend = await apiBoletas.crear(itemsApi, datosEntrega);
        if (ordenBackend) {
          try {
            const usuarioActivo = JSON.parse(localStorage.getItem('usuarioGamerZone') || '{}');
            if (usuarioActivo && typeof usuarioActivo === 'object') {
              localStorage.setItem('usuarioGamerZone', JSON.stringify({
                ...usuarioActivo,
                direccion: datosEntrega.direccion,
                region: datosEntrega.region,
                provincia: datosEntrega.provincia,
                comuna: datosEntrega.comuna
              }));
            }
          } catch {
            // Ignorar error al actualizar caché local
          }

          if (onCompraCompletada) {
            onCompraCompletada(ordenBackend);
          }
          setOrdenEmitida(ordenBackend);
          return;
        }
      } catch (apiErr) {
        if (!apiErr?.esErrorRed) {
          alert(apiErr?.message || 'No fue posible procesar la compra en el servidor.');
          return;
        }
      }
    }

    let usuarioActivoObj = {};
    try {
      usuarioActivoObj = JSON.parse(localStorage.getItem('usuarioGamerZone')) || {};
      if (typeof usuarioActivoObj === 'object' && usuarioActivoObj !== null) {
        const actualizado = {
          ...usuarioActivoObj,
          direccion: datosEntrega.direccion,
          region: datosEntrega.region,
          provincia: datosEntrega.provincia,
          comuna: datosEntrega.comuna
        };
        localStorage.setItem('usuarioGamerZone', JSON.stringify(actualizado));
        usuarioActivoObj = actualizado;
      }
    } catch (e) {
      console.error(e);
    }

    // Descuento automático de stock en localStorage
    try {
      const productosGuardados = JSON.parse(localStorage.getItem('productosGamerZone')) || [];
      if (productosGuardados.length > 0) {
        const productosActualizados = productosGuardados.map((prod) => {
          const itemEnCarrito = carrito.find((item) => item.id === prod.id || item.codigo === prod.codigo);
          if (itemEnCarrito) {
            const stockActual = Number(prod.stock) || 0;
            const nuevoStock = Math.max(0, stockActual - (itemEnCarrito.cantidad || 1));
            return { ...prod, stock: nuevoStock };
          }
          return prod;
        });

        localStorage.setItem('productosGamerZone', JSON.stringify(productosActualizados));
      }
    } catch (e) {
      console.error('Error al descontar stock en localStorage:', e);
    }

    const ahora = new Date();
    const nombreCliente =
      typeof usuario === 'object'
        ? usuario.nombre || usuario.email
        : usuarioActivoObj.nombre || usuario || 'Cliente GamerZone';
    const emailCliente =
      (typeof usuario === 'object' ? usuario?.email : '') ||
      usuarioActivoObj.email ||
      '';
    const rutCliente =
      (typeof usuario === 'object' ? usuario?.rut : '') ||
      usuarioActivoObj.rut ||
      'Sin R.U.T.';

    const nuevaOrden = {
      numBoleta: generarNumeroBoleta(),
      fechaISO: ahora.toISOString(),
      fecha: ahora.toLocaleDateString('es-CL'),
      hora: ahora.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }),
      estado: 'Emitida',
      usuario: nombreCliente,
      cliente: nombreCliente,
      email: emailCliente,
      rut: rutCliente,
      productos: carrito.map((item) => ({
        ...item,
        precio: parsePrecio(item.precio)
      })),
      total,
      datosEntrega: {
        ...datosEntrega,
        email: emailCliente,
        rut: rutCliente
      }
    };

    try {
      const historialPrevio = JSON.parse(localStorage.getItem('historialComprasGamerZone')) || [];
      const nuevoHistorial = [nuevaOrden, ...historialPrevio];
      localStorage.setItem('historialComprasGamerZone', JSON.stringify(nuevoHistorial));
    } catch (e) {
      console.error('Error al guardar compra en historial:', e);
    }

    if (onCompraCompletada) {
      onCompraCompletada(nuevaOrden);
    }

    setOrdenEmitida(nuevaOrden);
  };

  const handleCerrarBoleta = () => {
    setOrdenEmitida(null);
    if (vaciarCarrito) vaciarCarrito();
    cerrarCarrito();
  };

  return (
    <div className="modal-overlay" onClick={cerrarCarrito}>
      <div className="modal-carrito" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800' }}>🛒 Tu Carrito de Compras</h3>
          <button type="button" className="btn-cerrar" onClick={cerrarCarrito}>✕</button>
        </div>

        <div className="modal-body">
          {carrito.length === 0 ? (
            <p className="carrito-vacio" style={{ color: '#94a3b8', textAlign: 'center', marginTop: '40px' }}>
              Tu carrito está vacío por ahora.
            </p>
          ) : (
            <ul className="lista-carrito">
              {carrito.map((item) => {
                const precioNum = parsePrecio(item.precio);
                return (
                  <li key={item.id} className="item-carrito">
                    <img
                      src={item.imagen || FALLBACK_GAME_IMAGE}
                      alt={item.titulo || item.nombre}
                      onError={handleImageError}
                    />
                    <div className="info-item">
                      <h4 style={{ margin: '0 0 4px 0', fontSize: '0.92rem', color: '#ffffff' }}>
                        {item.titulo || item.nombre}
                      </h4>
                      <p className="detalles-item" style={{ color: '#34d399', fontWeight: '700' }}>
                        ${precioNum.toLocaleString('es-CL')} x <strong>{item.cantidad}</strong>
                      </p>
                      {actualizarCantidad && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                          <button
                            type="button"
                            onClick={() => actualizarCantidad(item.id, -1)}
                            style={{ width: '24px', height: '24px', borderRadius: '4px', border: '1px solid #475569', backgroundColor: '#1e293b', color: '#fff', cursor: 'pointer', fontWeight: '700' }}
                          >
                            -
                          </button>
                          <span style={{ fontSize: '0.82rem', minWidth: '18px', textAlign: 'center' }}>{item.cantidad}</span>
                          <button
                            type="button"
                            onClick={() => actualizarCantidad(item.id, 1)}
                            style={{ width: '24px', height: '24px', borderRadius: '4px', border: '1px solid #475569', backgroundColor: '#1e293b', color: '#fff', cursor: 'pointer', fontWeight: '700' }}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn-eliminar"
                      onClick={() => eliminarDelCarrito(item.id)}
                      title="Eliminar producto"
                    >
                      🗑️
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {carrito.length > 0 && (
          <div className="modal-footer">
            <div className="total-compra">
              <span>Total:</span>
              <strong style={{ color: '#34d399' }}>${total.toLocaleString('es-CL')}</strong>
            </div>
            <button type="button" className="btn-primary btn-pagar" onClick={handleFinalizarCompra}>
              Finalizar Compra
            </button>
          </div>
        )}
      </div>

      {mostrarModalAuth && (
        <ModalAuthRequerido
          alIrALogin={handleIrALogin}
          alIrARegistro={handleIrARegistro}
          alCerrar={() => setMostrarModalAuth(false)}
        />
      )}

      {mostrarConfirmarDireccion && (
        <ModalConfirmarDireccion
          total={total}
          alConfirmar={handleConfirmarPedido}
          alCancelar={() => setMostrarConfirmarDireccion(false)}
        />
      )}

      {ordenEmitida && (
        <ModalBoleta
          orden={ordenEmitida}
          alFinalizar={handleCerrarBoleta}
        />
      )}
    </div>
  );
};

export default Carrito;
