import React from 'react';
import { descargarBoletaPDF } from '../../utils/boletaPdf';
import { esBoletaActiva } from '../../utils/authStorage';

const ModalDetalleBoleta = ({
  orden,
  alCerrar,
  alCerrarX,
  onDevolverBoleta,
  onEliminarBoleta
}) => {
  if (!orden) return null;

  const usuariosLocales = JSON.parse(localStorage.getItem('usuariosGamerZone') || '[]');
  const usuarioSesion = JSON.parse(
    localStorage.getItem('usuarioGamerZone') ||
    localStorage.getItem('usuarioSesionGamerZone') ||
    '{}'
  );

  const emailCliente = orden.email || orden.datosEntrega?.email || usuarioSesion.email || 'No registrado';
  const nombreCliente =
    orden.usuario || orden.cliente || orden.datosEntrega?.nombre || usuarioSesion.nombre || 'Cliente GamerZone';

  const usuarioEncontrado = usuariosLocales.find(
    (u) =>
      (emailCliente !== 'No registrado' &&
        String(u.email || '').toLowerCase().trim() === String(emailCliente).toLowerCase().trim()) ||
      (nombreCliente &&
        String(u.nombre || '').toLowerCase().trim() === String(nombreCliente).toLowerCase().trim())
  );

  let rutCliente = 'Sin R.U.T.';
  if (orden.rut && orden.rut !== '11.111.111-1' && orden.rut !== 'Sin R.U.T.' && orden.rut !== 'Sin RUT') {
    rutCliente = orden.rut;
  } else if (orden.datosEntrega?.rut && orden.datosEntrega.rut !== '11.111.111-1') {
    rutCliente = orden.datosEntrega.rut;
  } else if (usuarioEncontrado?.rut) {
    rutCliente = usuarioEncontrado.rut;
  } else if (usuarioSesion?.rut) {
    rutCliente = usuarioSesion.rut;
  }

  const listaProductos = orden.productos || orden.items || orden.carrito || [];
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
      : typeof orden.montoTotal === 'number'
      ? orden.montoTotal
      : parseInt(String(orden.total || orden.montoTotal || 0).replace(/\D/g, ''), 10) || 0;

  const montoNeto = Math.round(totalBruto / 1.19);
  const montoIVA = totalBruto - montoNeto;
  const numBoleta = orden.numBoleta || orden.idBoleta || orden.id || '161906';
  const activa = esBoletaActiva(orden);
  const estadoTexto = orden.estado || 'Emitida';

  const generarPlantillaHTML = () => `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Boleta N° ${numBoleta} - GamerZone</title>
      <style>
        body { font-family: Arial, sans-serif; color: #333; background-color: #f0f0f0; padding: 40px; margin: 0; }
        .boleta-container { max-width: 850px; margin: 0 auto; background: #fff; border: 2px solid #0070f3; border-radius: 8px; padding: 40px; box-sizing: border-box; }
        .header { display: flex; justify-content: space-between; margin-bottom: 20px; align-items: flex-start; }
        .empresa-info h1 { color: #0070f3; margin: 0 0 10px 0; font-size: 22px; font-weight: 900; }
        .empresa-info p { margin: 3px 0; font-size: 13px; color: #444; }
        .sii-box { border: 2px solid #dc2626; color: #dc2626; padding: 15px 35px; text-align: center; font-weight: bold; border-radius: 4px; }
        .sii-box p { margin: 4px 0; font-size: 15px; }
        .divider { border-top: 2px solid #0070f3; margin: 25px 0; }
        .cliente-info { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 18px; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 13px; color: #111; }
        table { width: 100%; border-collapse: collapse; margin-top: 25px; font-size: 13px; }
        th { background-color: #0070f3; color: white; text-align: left; padding: 12px; font-size: 12px; }
        td { padding: 12px; border-bottom: 1px solid #e2e8f0; color: #111; }
        .totales-container { display: flex; justify-content: flex-end; margin-top: 20px; }
        .totales-box { width: 300px; border: 1px solid #e2e8f0; border-radius: 6px; padding: 15px 20px; background-color: #f8fafc; }
        .totales-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; color: #555; }
        .totales-total { display: flex; justify-content: space-between; margin-top: 12px; padding-top: 12px; border-top: 2px solid #0070f3; font-weight: 900; font-size: 16px; color: #000; }
      </style>
    </head>
    <body>
      <div class="boleta-container">
        <div class="header">
          <div class="empresa-info">
            <h1>🎮 GAMERZONE CHILE</h1>
            <p>GamerZone SpA | R.U.T. 76.543.210-K</p>
            <p>Giro: Venta de Videojuegos y Equipamiento Gamer</p>
            <p>Av. Providencia 1234, Santiago, Chile</p>
          </div>
          <div class="sii-box">
            <p>R.U.T. 76.543.210-K</p>
            <p>BOLETA ELECTRÓNICA</p>
            <p>N° ${numBoleta}</p>
          </div>
        </div>
        <div class="divider"></div>
        <div class="cliente-info">
          <div>
            <p><strong>Estado:</strong> ${estadoTexto.toUpperCase()}</p>
            <p><strong>Cliente:</strong> ${nombreCliente}</p>
            <p><strong>Fecha Emisión:</strong> ${orden.fecha || 'N/A'} ${orden.hora || ''}</p>
          </div>
          <div>
            <p><strong>R.U.T.:</strong> ${rutCliente}</p>
            <p><strong>Correo:</strong> ${emailCliente}</p>
            <p><strong>Dirección:</strong> ${direccionCliente}</p>
          </div>
        </div>
        <table>
          <thead><tr><th>CÓDIGO</th><th>PRODUCTO</th><th>CANT.</th><th>PRECIO UN.</th><th>SUBTOTAL</th></tr></thead>
          <tbody>
            ${listaProductos
              .map((p, i) => {
                const precioNum =
                  typeof p.precio === 'number'
                    ? p.precio
                    : parseInt(String(p.precio || 0).replace(/\D/g, ''), 10) || 0;
                const cantidad = p.cantidad || 1;
                return `<tr><td>${p.codigo || `GZ-00${i + 1}`}</td><td><strong>${p.titulo || p.nombre}</strong></td><td>${cantidad}</td><td>$${precioNum.toLocaleString('es-CL')}</td><td><strong>$${(precioNum * cantidad).toLocaleString('es-CL')}</strong></td></tr>`;
              })
              .join('')}
          </tbody>
        </table>
        <div class="totales-container">
          <div class="totales-box">
            <div class="totales-row"><span>Monto Neto:</span><span>$${montoNeto.toLocaleString('es-CL')}</span></div>
            <div class="totales-row"><span>19% I.V.A.:</span><span>$${montoIVA.toLocaleString('es-CL')}</span></div>
            <div class="totales-total"><span>Total Bruto:</span><span style="color:#10b981;">$${totalBruto.toLocaleString('es-CL')}</span></div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  const handleVerEnNavegador = () => {
    const ventanaNueva = window.open('', '_blank');
    if (ventanaNueva) {
      ventanaNueva.document.write(generarPlantillaHTML());
      ventanaNueva.document.close();
    }
  };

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
        backgroundColor: 'rgba(10, 15, 29, 0.85)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 4000,
        padding: '16px'
      }}
    >
      <div
        style={{
          backgroundColor: '#1f293d',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '28px 32px',
          width: '100%',
          maxWidth: '580px',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
          color: '#ffffff'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#ffffff' }}>Boleta #{numBoleta}</h3>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: '800',
                padding: '3px 10px',
                borderRadius: '999px',
                backgroundColor: activa ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: activa ? '#34d399' : '#f87171',
                border: `1px solid ${activa ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`
              }}
            >
              {estadoTexto.toUpperCase()}
            </span>
          </div>
          <button
            type="button"
            onClick={alCerrarX || alCerrar}
            style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.3rem', cursor: 'pointer', fontWeight: 'bold' }}
          >
            ✕
          </button>
        </div>

        <div style={{ margin: '16px 0', fontSize: '0.88rem', color: '#cbd5e1', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', backgroundColor: '#0f172a', padding: '14px', borderRadius: '10px', border: '1px solid #334155' }}>
          <div><strong>Fecha:</strong> {orden.fecha || orden.fechaCompra || 'N/A'} {orden.hora || ''}</div>
          <div><strong>R.U.T.:</strong> <span style={{ color: '#38bdf8', fontWeight: '700' }}>{rutCliente}</span></div>
          <div><strong>Cliente:</strong> {nombreCliente}</div>
          <div><strong>Correo:</strong> {emailCliente}</div>
          <div style={{ gridColumn: '1 / -1' }}><strong>Dirección:</strong> {direccionCliente}</div>
          {!activa && orden.fechaDevolucion && (
            <div style={{ gridColumn: '1 / -1', color: '#f87171' }}>
              <strong>Devuelta el:</strong> {orden.fechaDevolucion}
            </div>
          )}
        </div>

        <h4 style={{ margin: '14px 0 8px 0', fontSize: '0.95rem', color: '#38bdf8' }}>Detalle de Juegos:</h4>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.88rem', borderTop: '1px solid #334155', maxHeight: '180px', overflowY: 'auto' }}>
          {listaProductos.map((p, i) => {
            const precioNum =
              typeof p.precio === 'number'
                ? p.precio
                : parseInt(String(p.precio || 0).replace(/\D/g, ''), 10) || 0;
            const subtotal = precioNum * (p.cantidad || 1);
            return (
              <li key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #334155' }}>
                <span>{p.titulo || p.nombre} (x{p.cantidad || 1})</span>
                <strong style={{ color: '#34d399' }}>${subtotal.toLocaleString('es-CL')}</strong>
              </li>
            );
          })}
        </ul>

        <div style={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '10px', padding: '12px 16px', marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.88rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8' }}>
            <span>Monto Neto:</span>
            <span>${montoNeto.toLocaleString('es-CL')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8' }}>
            <span>19% I.V.A.:</span>
            <span>${montoIVA.toLocaleString('es-CL')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #334155', paddingTop: '8px', marginTop: '2px' }}>
            <span style={{ fontWeight: '700', fontSize: '1.05rem', color: '#ffffff' }}>Total Bruto:</span>
            <span style={{ fontWeight: '800', fontSize: '1.35rem', color: activa ? '#34d399' : '#94a3b8', textDecoration: activa ? 'none' : 'line-through' }}>
              ${totalBruto.toLocaleString('es-CL')}
            </span>
          </div>
        </div>

        <div style={{ marginTop: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleDescargarPDF}
              style={{ padding: '9px 14px', border: 'none', borderRadius: '8px', backgroundColor: '#10b981', color: '#ffffff', cursor: 'pointer', fontWeight: '800', fontSize: '0.82rem' }}
            >
              📄 Descargar PDF
            </button>
            <button
              type="button"
              onClick={handleVerEnNavegador}
              style={{ padding: '9px 14px', border: '1px solid #38bdf8', borderRadius: '8px', backgroundColor: 'transparent', color: '#38bdf8', cursor: 'pointer', fontWeight: '700', fontSize: '0.82rem' }}
            >
              Formato SII
            </button>
            {activa && onDevolverBoleta && (
              <button
                type="button"
                onClick={() => onDevolverBoleta(orden)}
                style={{ padding: '9px 14px', border: '1px solid #f59e0b', borderRadius: '8px', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', cursor: 'pointer', fontWeight: '700', fontSize: '0.82rem' }}
              >
                ↩️ Devolver
              </button>
            )}
            {onEliminarBoleta && (
              <button
                type="button"
                onClick={() => onEliminarBoleta(orden)}
                style={{ padding: '9px 14px', border: '1px solid #ef4444', borderRadius: '8px', backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#f87171', cursor: 'pointer', fontWeight: '700', fontSize: '0.82rem' }}
              >
                🗑️ Eliminar
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={alCerrar}
            style={{ padding: '9px 16px', border: 'none', borderRadius: '8px', backgroundColor: '#0070f3', color: '#ffffff', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem' }}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalDetalleBoleta;
