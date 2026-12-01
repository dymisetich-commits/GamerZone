import React, { useState, useMemo } from 'react';
import { coincidePeriodoBoleta, esBoletaActiva } from '../../utils/authStorage';
import { descargarBoletaPDF } from '../../utils/boletaPdf';

const ModalBoletasCliente = ({
  cliente,
  boletas = [],
  alCerrar,
  alCerrarX,
  alVerDetalleOrden,
  onDevolverBoleta,
  onEliminarBoleta
}) => {
  const [periodo, setPeriodo] = useState('todos');
  const [busqueda, setBusqueda] = useState('');

  const boletasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return (boletas || []).filter((boleta) => {
      if (!coincidePeriodoBoleta(boleta, periodo)) return false;
      if (!q) return true;

      const num = String(boleta.numBoleta || boleta.idBoleta || boleta.id || '').toLowerCase();
      const juegos = (boleta.productos || boleta.items || [])
        .map((p) => String(p.titulo || p.nombre || '').toLowerCase())
        .join(' ');
      return num.includes(q) || juegos.includes(q);
    });
  }, [boletas, periodo, busqueda]);

  if (!cliente) return null;

  const obtenerPrecioNumerico = (precio) => {
    return typeof precio === 'number'
      ? precio
      : parseInt(String(precio || 0).replace(/[^0-9]/g, ''), 10) || 0;
  };

  const totalAcumulado = boletasFiltradas
    .filter((b) => esBoletaActiva(b))
    .reduce((sum, b) => sum + obtenerPrecioNumerico(b.total || b.montoTotal), 0);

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
        zIndex: 2000,
        padding: '20px'
      }}
    >
      <div
        style={{
          backgroundColor: '#1f293d',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '26px 30px',
          width: '100%',
          maxWidth: '760px',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Cabecera */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #334155', paddingBottom: '14px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800', color: '#38bdf8' }}>
              Historial de Boletas
            </h3>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
              Cliente: <strong style={{ color: '#ffffff' }}>{cliente.nombre}</strong> ({cliente.email})
            </span>
          </div>
          <button
            type="button"
            onClick={alCerrarX || alCerrar}
            style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.4rem', cursor: 'pointer', fontWeight: 'bold' }}
          >
            ✕
          </button>
        </div>

        {/* Filtros por período y búsqueda */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { id: 'todos', label: 'Todos' },
              { id: 'dia', label: 'Hoy' },
              { id: 'mes', label: 'Este Mes' },
              { id: 'anio', label: 'Este Año' }
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriodo(p.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: '1px solid #334155',
                  backgroundColor: periodo === p.id ? '#0070f3' : '#0f172a',
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar N° boleta o juego..."
            style={{
              flex: '1 1 200px',
              maxWidth: '280px',
              padding: '7px 12px',
              borderRadius: '8px',
              border: '1px solid #334155',
              backgroundColor: '#0f172a',
              color: '#ffffff',
              fontSize: '0.84rem',
              outline: 'none'
            }}
          />
        </div>

        {/* Lista de boletas */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '6px' }}>
          {boletasFiltradas.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
              No se encontraron boletas con los filtros seleccionados.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {boletasFiltradas.map((boleta, idx) => {
                const activa = esBoletaActiva(boleta);
                const numBoleta = boleta.numBoleta || boleta.idBoleta || boleta.id || 100000 + idx;
                const productosLista = boleta.productos || boleta.items || [];

                return (
                  <div
                    key={numBoleta + '-' + idx}
                    style={{
                      backgroundColor: '#0f172a',
                      border: `1px solid ${activa ? '#334155' : 'rgba(239, 68, 68, 0.4)'}`,
                      borderRadius: '10px',
                      padding: '16px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontWeight: '800', color: '#0070f3', fontSize: '1rem' }}>
                          Boleta #{numBoleta}
                        </span>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: '800',
                            padding: '2px 9px',
                            borderRadius: '999px',
                            backgroundColor: activa ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                            color: activa ? '#34d399' : '#f87171',
                            border: `1px solid ${activa ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`
                          }}
                        >
                          {activa ? 'Emitida' : 'Devuelta'}
                        </span>
                      </div>

                      <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                        {boleta.fecha}{boleta.hora && !String(boleta.fecha || '').includes(':') ? ` ${boleta.hora}` : ''}
                      </span>

                      <span
                        style={{
                          fontWeight: '800',
                          color: activa ? '#34d399' : '#94a3b8',
                          fontSize: '1.05rem',
                          textDecoration: activa ? 'none' : 'line-through'
                        }}
                      >
                        ${obtenerPrecioNumerico(boleta.total).toLocaleString('es-CL')}
                      </span>
                    </div>

                    {productosLista.length > 0 && (
                      <div style={{ fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '10px' }}>
                        {productosLista.map((p) => `${p.titulo || p.nombre} (x${p.cantidad || 1})`).join(' • ')}
                      </div>
                    )}

                    {!activa && boleta.fechaDevolucion && (
                      <div style={{ fontSize: '0.76rem', color: '#f87171', marginBottom: '8px' }}>
                        Devuelta el: {boleta.fechaDevolucion}
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => alVerDetalleOrden(boleta)}
                        style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #38bdf8', background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem' }}
                      >
                        Ver detalle
                      </button>

                      <button
                        type="button"
                        onClick={() => descargarBoletaPDF({ ...boleta, rut: boleta.rut || cliente.rut, email: boleta.email || cliente.email })}
                        style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', backgroundColor: '#10b981', color: '#ffffff', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem' }}
                      >
                        📄 Descargar PDF
                      </button>

                      {activa && onDevolverBoleta && (
                        <button
                          type="button"
                          onClick={() => onDevolverBoleta(boleta)}
                          style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #f59e0b', background: 'rgba(245, 158, 11, 0.12)', color: '#fbbf24', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem' }}
                        >
                          ↩️ Devolver
                        </button>
                      )}

                      {onEliminarBoleta && (
                        <button
                          type="button"
                          onClick={() => onEliminarBoleta(boleta)}
                          style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #ef4444', background: 'rgba(239, 68, 68, 0.12)', color: '#f87171', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem' }}
                        >
                          🗑️ Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #334155', paddingTop: '14px', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>
            Total activo filtrado: <strong style={{ color: '#34d399', fontSize: '1rem' }}>${totalAcumulado.toLocaleString('es-CL')}</strong>
          </div>
          <button
            type="button"
            onClick={alCerrar}
            style={{ backgroundColor: '#0070f3', color: '#ffffff', border: 'none', padding: '8px 18px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalBoletasCliente;
