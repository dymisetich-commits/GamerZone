import React from 'react';
import { CATEGORIAS_JUEGOS, FALLBACK_GAME_IMAGE, handleImageError } from '../../data/productosData';
import { coincidePeriodoBoleta, esBoletaActiva } from '../../utils/authStorage';
import { descargarBoletaPDF } from '../../utils/boletaPdf';

const obtenerCodigoProducto = (prod, index = 0) => {
  if (prod && prod.codigo && String(prod.codigo).trim().length > 0) {
    return prod.codigo;
  }
  const num = prod?.id || index + 1;
  return `GZ-${String(num).padStart(4, '0')}`;
};

const DashboardView = ({
  totalVentas,
  productos = [],
  productosCriticos = [],
  productosPorAgotar = [],
  productosOptimos = [],
  listaClientes = [],
  listaAdmins = [],
  historialCompras = [],
  formatearMonedaCLP,
  parsePrecioLimpio,
  setTabActiva,
  onVerBoleta
}) => {
  const boletasActivas = historialCompras.filter((b) => esBoletaActiva(b));
  const boletasDevueltas = historialCompras.filter((b) => !esBoletaActiva(b));

  const boletasHoy = boletasActivas.filter((b) => coincidePeriodoBoleta(b, 'dia')).length;
  const boletasMes = boletasActivas.filter((b) => coincidePeriodoBoleta(b, 'mes')).length;
  const boletasAnio = boletasActivas.filter((b) => coincidePeriodoBoleta(b, 'anio')).length;

  const juegosStockBajo = productosCriticos.length + productosPorAgotar.length;

  // Ventas reales por categoría calculadas desde las boletas activas
  const ventasPorCategoria = CATEGORIAS_JUEGOS.map((cat) => {
    let unidades = 0;
    let ingresos = 0;

    boletasActivas.forEach((boleta) => {
      const items = boleta.productos || boleta.items || boleta.carrito || [];
      items.forEach((item) => {
        const prodCatalogo = productos.find(
          (p) => p.id === item.id || String(p.titulo || '').toLowerCase() === String(item.titulo || item.nombre || '').toLowerCase()
        );
        const catItem = item.categoria || prodCatalogo?.categoria || '';
        if (catItem.toLowerCase().trim() === cat.nombre.toLowerCase().trim()) {
          const cant = Number(item.cantidad) || 1;
          const precio = parsePrecioLimpio(item.precio || prodCatalogo?.precio);
          unidades += cant;
          ingresos += precio * cant;
        }
      });
    });

    const juegosEnCat = productos.filter((p) => p.categoria === cat.nombre).length;

    return {
      ...cat,
      unidades,
      ingresos,
      juegosEnCat
    };
  });

  const maxIngresoCat = Math.max(...ventasPorCategoria.map((c) => c.ingresos), 1);

  // Gráfico Donut SVG 100% dinámico
  const totalProductos = productos.length || 1;
  const pctOptimo = (productosOptimos.length / totalProductos) * 100;
  const pctPorAgotar = (productosPorAgotar.length / totalProductos) * 100;
  const pctCritico = (productosCriticos.length / totalProductos) * 100;
  const offsetPorAgotar = -pctOptimo;
  const offsetCritico = -(pctOptimo + pctPorAgotar);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 1. TARJETAS KPI EN TIEMPO REAL */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
        <KpiCardModerno
          titulo="Ingresos Reales"
          valor={formatearMonedaCLP(totalVentas)}
          subtitulo={
            boletasDevueltas.length > 0
              ? `${boletasActivas.length} activas • ${boletasDevueltas.length} devuelta(s)`
              : `${boletasActivas.length} boleta(s) emitida(s)`
          }
          icono="💰"
          colorBorder="#10b981"
          colorTexto="#34d399"
          onClick={() => setTabActiva('boletas')}
        />

        <KpiCardModerno
          titulo="Boletas Emitidas"
          valor={boletasActivas.length}
          subtitulo={`Hoy: ${boletasHoy} | Mes: ${boletasMes} | Año: ${boletasAnio}`}
          icono="🧾"
          colorBorder="#38bdf8"
          colorTexto="#38bdf8"
          onClick={() => setTabActiva('boletas')}
        />

        <KpiCardModerno
          titulo="Juegos y Stock"
          valor={`${productos.length} juegos`}
          subtitulo={
            juegosStockBajo > 0
              ? `${productosCriticos.length} crítico • ${productosPorAgotar.length} por agotar`
              : 'Todo el stock óptimo'
          }
          esAlerta={productosCriticos.length > 0}
          icono="🎮"
          colorBorder={productosCriticos.length > 0 ? '#ef4444' : '#f59e0b'}
          colorTexto={productosCriticos.length > 0 ? '#f87171' : '#fde047'}
          onClick={() => setTabActiva('critico')}
        />

        <KpiCardModerno
          titulo="Usuarios del Sistema"
          valor={`${listaClientes.length + listaAdmins.length}`}
          subtitulo={`${listaClientes.length} clientes • ${listaAdmins.length} admin(s)`}
          icono="👥"
          colorBorder="#8b5cf6"
          colorTexto="#a78bfa"
          onClick={() => setTabActiva('usuarios')}
        />
      </div>

      {/* 2. VENTAS POR CATEGORÍA + ESTADO DE INVENTARIO */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
        {/* Ventas reales por categoría */}
        <div style={cardEstiloGamer}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#ffffff' }}>
                Ventas por Categoría (Tiempo Real)
              </h3>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Calculado directamente desde las boletas activas
              </span>
            </div>
            <button
              type="button"
              onClick={() => setTabActiva('reportes')}
              style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', fontWeight: '700', fontSize: '0.8rem' }}
            >
              Ver reportes →
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {ventasPorCategoria.map((cat) => {
              const ancho = cat.ingresos > 0 ? Math.max(8, (cat.ingresos / maxIngresoCat) * 100) : 0;
              return (
                <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', alignItems: 'center' }}>
                    <span style={{ color: '#e2e8f0', fontWeight: '700' }}>
                      {cat.icono} {cat.nombre}{' '}
                      <span style={{ color: '#64748b', fontWeight: '500' }}>({cat.juegosEnCat} juegos)</span>
                    </span>
                    <span style={{ color: cat.ingresos > 0 ? '#34d399' : '#64748b', fontWeight: '800' }}>
                      {formatearMonedaCLP(cat.ingresos)} ({cat.unidades} u.)
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '8px', backgroundColor: '#0f172a', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${ancho}%`,
                        height: '100%',
                        backgroundColor: cat.color,
                        borderRadius: '999px',
                        transition: 'width 0.4s ease'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Estado de Inventario */}
        <div style={cardEstiloGamer}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', fontWeight: '800', color: '#ffffff' }}>
                Estado de Inventario
              </h3>
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Proporción real de stock</span>
            </div>
            <button
              type="button"
              onClick={() => setTabActiva('critico')}
              style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', fontWeight: '700', fontSize: '0.8rem' }}
            >
              Control Stock →
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '18px 0' }}>
            <svg width="140" height="140" viewBox="0 0 36 36">
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#334155"
                strokeWidth="3.8"
              />
              {pctOptimo > 0 && (
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3.8"
                  strokeDasharray={`${pctOptimo}, 100`}
                  strokeDashoffset="0"
                />
              )}
              {pctPorAgotar > 0 && (
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="3.8"
                  strokeDasharray={`${pctPorAgotar}, 100`}
                  strokeDashoffset={offsetPorAgotar}
                />
              )}
              {pctCritico > 0 && (
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="3.8"
                  strokeDasharray={`${pctCritico}, 100`}
                  strokeDashoffset={offsetCritico}
                />
              )}
              <text x="18" y="20.5" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="900">
                {productos.length}
              </text>
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#86efac', fontWeight: '600' }}>🟢 Óptimo (&gt; 15 u.):</span>
              <strong style={{ color: '#ffffff' }}>{productosOptimos.length} juegos</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#fde047', fontWeight: '600' }}>🟡 Por Agotar (6-15 u.):</span>
              <strong style={{ color: '#ffffff' }}>{productosPorAgotar.length} juegos</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#fca5a5', fontWeight: '600' }}>🔴 Crítico (≤ 5 u.):</span>
              <strong style={{ color: '#ffffff' }}>{productosCriticos.length} juegos</strong>
            </div>
          </div>
        </div>
      </div>

      {/* 3. ÚLTIMAS TRANSACCIONES + JUEGOS CON STOCK BAJO / DESTACADOS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
        {/* Últimas Transacciones con acceso directo al Detalle y PDF */}
        <div style={cardEstiloGamer}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: '#ffffff' }}>
              Últimas Transacciones
            </h3>
            <button
              type="button"
              onClick={() => setTabActiva('boletas')}
              style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', fontWeight: '700', fontSize: '0.8rem' }}
            >
              Ver Todas →
            </button>
          </div>

          {historialCompras.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '0.86rem' }}>
              No hay transacciones registradas aún. Realiza una compra en la tienda para ver métricas en vivo.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {historialCompras.slice(0, 5).map((ord, idx) => {
                const activa = esBoletaActiva(ord);
                const numBoleta = ord.numBoleta || ord.idBoleta || ord.id || 100000 + idx;
                return (
                  <div
                    key={numBoleta + '-' + idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      backgroundColor: '#0f172a',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: `1px solid ${activa ? '#334155' : 'rgba(239, 68, 68, 0.35)'}`
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0070f3' }}>
                          #{numBoleta}
                        </span>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: '800',
                            padding: '2px 7px',
                            borderRadius: '999px',
                            backgroundColor: activa ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                            color: activa ? '#34d399' : '#f87171'
                          }}
                        >
                          {activa ? 'Emitida' : 'Devuelta'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#cbd5e1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {ord.usuario || ord.cliente || ord.email || 'Cliente Registrado'} • {ord.fecha}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <span
                        style={{
                          fontSize: '0.86rem',
                          fontWeight: '800',
                          color: activa ? '#34d399' : '#94a3b8',
                          textDecoration: activa ? 'none' : 'line-through'
                        }}
                      >
                        {formatearMonedaCLP(ord.total || ord.montoTotal || ord.totalPagar)}
                      </span>
                      {onVerBoleta && (
                        <button
                          type="button"
                          onClick={() => onVerBoleta(ord)}
                          title="Ver detalle de boleta"
                          style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #38bdf8', background: 'transparent', color: '#38bdf8', cursor: 'pointer', fontSize: '0.72rem', fontWeight: '700' }}
                        >
                          Detalle
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => descargarBoletaPDF(ord)}
                        title="Descargar PDF"
                        style={{ padding: '4px 8px', borderRadius: '6px', border: 'none', backgroundColor: '#10b981', color: '#ffffff', cursor: 'pointer', fontSize: '0.72rem', fontWeight: '700' }}
                      >
                        PDF
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Catálogo / Alertas de Stock */}
        <div style={cardEstiloGamer}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: '#ffffff' }}>
              {productosCriticos.length > 0 ? 'Alertas de Stock y Catálogo' : 'Resumen del Catálogo'}
            </h3>
            <button
              type="button"
              onClick={() => setTabActiva('productos')}
              style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', fontWeight: '700', fontSize: '0.8rem' }}
            >
              Gestionar Juegos →
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {(productosCriticos.length > 0 ? [...productosCriticos, ...productos] : productos)
              .filter((v, i, arr) => arr.findIndex((x) => x.id === v.id) === i)
              .slice(0, 5)
              .map((p, idx) => {
                const stockNum = parsePrecioLimpio(p.stock);
                return (
                  <div
                    key={p.id || idx}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #334155', paddingBottom: '10px', gap: '10px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <span style={{ fontWeight: '800', color: '#0070f3', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                        {obtenerCodigoProducto(p, idx)}
                      </span>
                      <img
                        src={p.imagen || FALLBACK_GAME_IMAGE}
                        alt={p.titulo || p.nombre}
                        onError={handleImageError}
                        style={{ width: '42px', height: '28px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.86rem', fontWeight: '700', color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {p.titulo || p.nombre}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{p.categoria}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '0.86rem', fontWeight: '800', color: '#34d399' }}>{formatearMonedaCLP(p.precio)}</div>
                      <div style={{ fontSize: '0.72rem', color: stockNum <= 5 ? '#f87171' : '#94a3b8', fontWeight: stockNum <= 5 ? '800' : '400' }}>
                        {stockNum === 0 ? 'AGOTADO' : `${stockNum} u. disp.`}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
};

const KpiCardModerno = ({ titulo, valor, subtitulo, icono, colorBorder, colorTexto, esAlerta, onClick }) => (
  <div
    onClick={onClick}
    role={onClick ? 'button' : undefined}
    style={{
      backgroundColor: '#1e293b',
      borderRadius: '14px',
      border: '1px solid #334155',
      borderLeft: `4px solid ${colorBorder || '#0070f3'}`,
      padding: '18px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '12px',
      cursor: onClick ? 'pointer' : 'default',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
      transition: 'transform 0.2s ease'
    }}
  >
    <div>
      <div style={{ fontSize: '0.76rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {titulo}
      </div>
      <div style={{ fontSize: '1.55rem', fontWeight: '900', color: '#ffffff', marginTop: '4px', whiteSpace: 'nowrap' }}>
        {valor}
      </div>
      <div style={{ fontSize: '0.74rem', fontWeight: '700', marginTop: '5px', color: esAlerta ? '#f87171' : colorTexto || '#34d399' }}>
        {subtitulo}
      </div>
    </div>
    <div style={{ fontSize: '1.7rem', backgroundColor: '#0f172a', padding: '10px 13px', borderRadius: '12px', border: '1px solid #334155', flexShrink: 0 }}>
      {icono}
    </div>
  </div>
);

const cardEstiloGamer = {
  backgroundColor: '#1e293b',
  borderRadius: '14px',
  border: '1px solid #334155',
  padding: '22px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
};

export default DashboardView;
