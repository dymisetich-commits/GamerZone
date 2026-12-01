import React, { useState } from 'react';
import { descargarBoletaPDF } from '../../utils/boletaPdf';

const ModalBoleta = ({ orden, alFinalizar }) => {
  const [fallbackBoleta] = useState(() => Math.floor(Math.random() * 90000) + 10000);
  if (!orden) return null;

  const rutCliente =
    orden.rut ||
    orden.rutCliente ||
    orden.clienteRut ||
    orden.datosEntrega?.rut ||
    orden.usuarioRut ||
    'Sin R.U.T.';
  const emailCliente = orden.email || orden.datosEntrega?.email || 'No registrado';

  const direccionCliente =
    orden.datosEntrega && typeof orden.datosEntrega === 'object'
      ? [
          orden.datosEntrega.direccion || '',
          orden.datosEntrega.comuna || '',
          orden.datosEntrega.region || ''
        ]
          .filter(Boolean)
          .join(', ') || 'Retiro en Tienda'
      : orden.direccion || 'Retiro en Tienda';

  const totalBruto =
    typeof orden.total === 'number'
      ? orden.total
      : parseInt(String(orden.total || 0).replace(/[^0-9]/g, ''), 10) || 0;

  const montoNeto = Math.round(totalBruto / 1.19);
  const montoIVA = totalBruto - montoNeto;
  const numBoleta = orden.numBoleta || fallbackBoleta;
  const estado = orden.estado || 'Emitida';
  const esDevuelta = estado.toLowerCase() === 'devuelta';

  const handleDescargarPDF = () => {
    descargarBoletaPDF({
      ...orden,
      numBoleta,
      rut: rutCliente,
      email: emailCliente
    });
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 3000,
        padding: '16px'
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          padding: '28px',
          width: '100%',
          maxWidth: '620px',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)',
          color: '#1e293b'
        }}
      >
        {/* Encabezado del Modal */}
        <div
          style={{
            textAlign: 'center',
            borderBottom: '2px solid #0070f3',
            paddingBottom: '14px',
            marginBottom: '18px'
          }}
        >
          <h2 style={{ color: '#0070f3', margin: '0 0 4px 0', fontSize: '1.55rem', fontWeight: '900' }}>
            GAMERZONE
          </h2>
          <h4 style={{ margin: '0 0 6px 0', color: '#334155', fontWeight: '700' }}>
            BOLETA ELECTRÓNICA N° {numBoleta}
          </h4>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Emisión: {orden.fecha || 'N/A'}{orden.hora && !String(orden.fecha || '').includes(':') ? ` ${orden.hora}` : ''}
            </span>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: '800',
                padding: '3px 10px',
                borderRadius: '999px',
                backgroundColor: esDevuelta ? '#fee2e2' : '#d1fae5',
                color: esDevuelta ? '#b91c1c' : '#047857'
              }}
            >
              {estado.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Datos Cliente */}
        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            padding: '14px 16px',
            borderRadius: '10px',
            marginBottom: '18px',
            fontSize: '0.88rem'
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
            <div><strong>Cliente:</strong> {orden.usuario || orden.cliente || 'Cliente GamerZone'}</div>
            <div><strong>R.U.T.:</strong> {rutCliente}</div>
            <div><strong>Correo:</strong> {emailCliente}</div>
            <div><strong>Despacho:</strong> {direccionCliente}</div>
          </div>
        </div>

        {/* Tabla Productos */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '18px', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#0f172a', color: '#ffffff' }}>
                <th style={{ padding: '10px', textAlign: 'left', borderRadius: '6px 0 0 6px' }}>Producto</th>
                <th style={{ padding: '10px', textAlign: 'center' }}>Cant.</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>Unitario</th>
                <th style={{ padding: '10px', textAlign: 'right', borderRadius: '0 6px 6px 0' }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {(orden.productos || []).map((p, i) => {
                const precioNum =
                  typeof p.precio === 'number'
                    ? p.precio
                    : parseInt(String(p.precio || 0).replace(/[^0-9]/g, ''), 10) || 0;
                const subtotal = precioNum * (p.cantidad || 1);
                return (
                  <tr key={i} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '10px', fontWeight: '600' }}>{p.titulo || p.nombre}</td>
                    <td style={{ padding: '10px', textAlign: 'center' }}>{p.cantidad || 1}</td>
                    <td style={{ padding: '10px', textAlign: 'right' }}>${precioNum.toLocaleString('es-CL')}</td>
                    <td style={{ padding: '10px', textAlign: 'right', fontWeight: '700' }}>
                      ${subtotal.toLocaleString('es-CL')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totales */}
        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '12px 16px',
            textAlign: 'right',
            marginBottom: '22px',
            fontSize: '0.9rem',
            color: '#475569'
          }}
        >
          <div style={{ marginBottom: '4px' }}>Monto Neto: <strong>${montoNeto.toLocaleString('es-CL')}</strong></div>
          <div style={{ marginBottom: '8px' }}>IVA (19%): <strong>${montoIVA.toLocaleString('es-CL')}</strong></div>
          <div style={{ fontSize: '1.35rem', fontWeight: '900', color: '#10b981', borderTop: '1px solid #cbd5e1', paddingTop: '8px' }}>
            Total Pagado: ${totalBruto.toLocaleString('es-CL')}
          </div>
        </div>

        {/* Botones */}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleDescargarPDF}
            style={{
              flex: 1,
              minWidth: '180px',
              padding: '12px 16px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: '#10b981',
              color: '#ffffff',
              fontWeight: '800',
              cursor: 'pointer',
              fontSize: '0.95rem'
            }}
          >
            📄 Descargar PDF
          </button>
          <button
            type="button"
            onClick={alFinalizar}
            style={{
              flex: 1,
              minWidth: '180px',
              padding: '12px 16px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: '#0070f3',
              color: '#ffffff',
              fontWeight: '800',
              cursor: 'pointer',
              fontSize: '0.95rem'
            }}
          >
            Aceptar y Cerrar 🎮
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalBoleta;
