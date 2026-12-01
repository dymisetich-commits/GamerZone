import React, { useState, useEffect } from 'react';
import Boton from '../components/atoms/Boton';
import ModalBoleta from '../components/molecules/ModalBoleta';
import { FALLBACK_GAME_IMAGE, handleImageError } from '../data/productosData';
import { descargarBoletaPDF } from '../utils/boletaPdf';
import { apiBoletas, obtenerToken } from '../services/api';

const HistorialCompras = ({ usuario, irATienda }) => {
  const [compras, setCompras] = useState([]);
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);

  useEffect(() => {
    let activo = true;

    const cargarHistorialLocal = () => {
      try {
        const historialTotal = JSON.parse(localStorage.getItem('historialComprasGamerZone')) || [];
        const usuariosLocales = JSON.parse(localStorage.getItem('usuariosGamerZone')) || [];

        let miEmail = '';
        let miNombre = '';

        if (typeof usuario === 'string') {
          if (usuario.includes('@')) miEmail = usuario.toLowerCase().trim();
          else miNombre = usuario.toLowerCase().trim();
        } else if (usuario && typeof usuario === 'object') {
          miEmail = String(usuario.email || '').toLowerCase().trim();
          miNombre = String(usuario.nombre || usuario.usuario || '').toLowerCase().trim();
        }

        const uEncontrado = usuariosLocales.find(
          (u) =>
            (miEmail && String(u.email || '').toLowerCase().trim() === miEmail) ||
            (miNombre && String(u.nombre || '').toLowerCase().trim() === miNombre)
        );

        if (uEncontrado) {
          if (!miEmail) miEmail = String(uEncontrado.email || '').toLowerCase().trim();
          if (!miNombre) miNombre = String(uEncontrado.nombre || '').toLowerCase().trim();
        }

        const misCompras = historialTotal.filter((boleta) => {
          const bUser = String(boleta.usuario || boleta.cliente || '').toLowerCase().trim();
          const bEmail = String(boleta.email || boleta.datosEntrega?.email || '').toLowerCase().trim();

          if (!miEmail && !miNombre) return true;

          return (
            (miEmail && (bEmail === miEmail || bUser === miEmail)) ||
            (miNombre && (bUser === miNombre || bUser.includes(miNombre) || miNombre.includes(bUser)))
          );
        });

        if (activo) setCompras(misCompras);
      } catch (e) {
        console.error('Error al cargar historial:', e);
      }
    };

    const cargar = async () => {
      if (obtenerToken()) {
        try {
          const boletasApi = await apiBoletas.misBoletas();
          if (activo && Array.isArray(boletasApi)) {
            setCompras(boletasApi);
            return;
          }
        } catch (err) {
          if (!err?.esErrorRed) {
            console.error('Error al obtener historial desde API:', err);
          }
        }
      }
      cargarHistorialLocal();
    };

    cargar();
    return () => {
      activo = false;
    };
  }, [usuario]);

  const resolverOrdenConRut = (compra) => {
    const usuariosLocales = JSON.parse(localStorage.getItem('usuariosGamerZone')) || [];
    const miEmail = typeof usuario === 'object' ? usuario?.email : typeof usuario === 'string' && usuario.includes('@') ? usuario : '';
    const miNombre = typeof usuario === 'object' ? usuario?.nombre : typeof usuario === 'string' && !usuario.includes('@') ? usuario : '';

    const uEncontrado = usuariosLocales.find(
      (u) =>
        (miEmail && String(u.email || '').toLowerCase().trim() === String(miEmail).toLowerCase().trim()) ||
        (miNombre && String(u.nombre || '').toLowerCase().trim() === String(miNombre).toLowerCase().trim())
    );

    const rutReal =
      (typeof usuario === 'object' && usuario?.rut) ||
      uEncontrado?.rut ||
      compra.rut ||
      compra.datosEntrega?.rut ||
      'Sin R.U.T.';

    return {
      ...compra,
      rut: rutReal,
      email: compra.email || miEmail || uEncontrado?.email || 'No registrado',
      rutCliente: rutReal,
      datosEntrega: {
        ...compra.datosEntrega,
        rut: rutReal
      }
    };
  };

  const handleAbrirBoleta = (compra) => {
    setOrdenSeleccionada(resolverOrdenConRut(compra));
  };

  const handleDescargarDirecto = (compra) => {
    descargarBoletaPDF(resolverOrdenConRut(compra));
  };

  return (
    <section style={{ backgroundColor: '#f8fafc', padding: '40px 20px', minHeight: '80vh' }}>
      <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
        <div style={{ marginBottom: '30px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '2.2rem', color: '#0f172a', fontWeight: '800', margin: 0 }}>
            📦 Mis Compras
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.95rem', marginTop: '6px' }}>
            Revisa tu historial de pedidos realizados en GamerZone y descarga tus boletas en PDF cuando las necesites.
          </p>
        </div>

        {compras.length === 0 ? (
          <div style={{ textAlign: 'center', backgroundColor: '#ffffff', padding: '50px 20px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '15px' }}>🎮</div>
            <h3 style={{ color: '#0f172a', margin: '0 0 10px 0', fontSize: '1.4rem', fontWeight: '700' }}>
              Aún no tienes compras registradas
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '25px' }}>
              Explora nuestro catálogo y equipa tu setup con los mejores juegos.
            </p>
            {irATienda && (
              <Boton
                onClick={irATienda}
                style={{ width: 'auto', backgroundColor: '#0070f3', color: '#ffffff', padding: '12px 24px', borderRadius: '8px', fontWeight: '700', border: 'none' }}
              >
                Ir al Catálogo
              </Boton>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {compras.map((compra, index) => {
              const estado = compra.estado || 'Emitida';
              const esDevuelta = estado.toLowerCase() === 'devuelta';

              return (
                <div
                  key={compra.numBoleta || index}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                  }}
                >
                  {/* Cabecera */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0070f3', backgroundColor: '#e0f2fe', padding: '4px 12px', borderRadius: '12px', textTransform: 'uppercase' }}>
                        Boleta N° {compra.numBoleta}
                      </span>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: '800',
                          padding: '4px 10px',
                          borderRadius: '999px',
                          backgroundColor: esDevuelta ? '#fee2e2' : '#d1fae5',
                          color: esDevuelta ? '#b91c1c' : '#047857'
                        }}
                      >
                        {estado}
                      </span>
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        📅 {compra.fecha}{compra.hora && !String(compra.fecha || '').includes(':') ? ` ${compra.hora}` : ''}
                      </span>
                    </div>

                    <div style={{ fontSize: '1.25rem', fontWeight: '800', color: esDevuelta ? '#94a3b8' : '#10b981', textDecoration: esDevuelta ? 'line-through' : 'none' }}>
                      ${(Number(compra.total) || 0).toLocaleString('es-CL')}
                    </div>
                  </div>

                  {/* Productos */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {compra.productos && compra.productos.map((prod, pIdx) => (
                      <div key={prod.id || pIdx} style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <img
                          src={prod.imagen || FALLBACK_GAME_IMAGE}
                          alt={prod.titulo || prod.nombre}
                          onError={handleImageError}
                          style={{ width: '56px', height: '42px', objectFit: 'cover', borderRadius: '6px', backgroundColor: '#0f172a' }}
                        />
                        <div style={{ flex: 1 }}>
                          <h5 style={{ margin: 0, fontSize: '0.95rem', color: '#0f172a', fontWeight: '700' }}>
                            {prod.titulo || prod.nombre}
                          </h5>
                          <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: '#64748b' }}>
                            Cantidad: {prod.cantidad || 1}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pie con acciones */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: '0.85rem', color: '#475569' }}>
                      📍 <strong>Entrega:</strong> {compra.datosEntrega?.direccion || 'Retiro en tienda'}
                      {compra.datosEntrega?.comuna ? `, ${compra.datosEntrega.comuna}` : ''}
                      {esDevuelta && compra.fechaDevolucion && (
                        <span style={{ marginLeft: '10px', color: '#b91c1c', fontWeight: '600' }}>
                          (Devuelta el {compra.fechaDevolucion})
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <Boton
                        onClick={() => handleAbrirBoleta(compra)}
                        style={{
                          width: 'auto',
                          backgroundColor: '#0f172a',
                          color: '#38bdf8',
                          border: '1px solid #1e293b',
                          padding: '8px 16px',
                          borderRadius: '8px',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          cursor: 'pointer'
                        }}
                      >
                        Ver Boleta
                      </Boton>

                      <Boton
                        onClick={() => handleDescargarDirecto(compra)}
                        style={{
                          width: 'auto',
                          backgroundColor: '#10b981',
                          color: '#ffffff',
                          border: 'none',
                          padding: '8px 16px',
                          borderRadius: '8px',
                          fontSize: '0.85rem',
                          fontWeight: '700',
                          cursor: 'pointer'
                        }}
                      >
                        📄 Descargar PDF
                      </Boton>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {ordenSeleccionada && (
          <ModalBoleta
            orden={ordenSeleccionada}
            alFinalizar={() => setOrdenSeleccionada(null)}
          />
        )}
      </div>
    </section>
  );
};

export default HistorialCompras;
