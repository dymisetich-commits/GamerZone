import React, { useState } from 'react';
import { FALLBACK_GAME_IMAGE, NOMBRES_CATEGORIAS } from '../../data/productosData';

const labelEstiloGamer = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: '700',
  color: '#cbd5e1',
  marginBottom: '6px',
  textAlign: 'left'
};

const inputEstiloGamer = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: '8px',
  border: '1px solid #334155',
  backgroundColor: '#0f172a',
  color: '#ffffff',
  fontSize: '0.9rem',
  boxSizing: 'border-box',
  outline: 'none'
};

const ModalProducto = ({ esEdicion, formData, setFormData, onSubmit, alGuardar, alCerrar }) => {
  const [imagenConError, setImagenConError] = useState(null);
  const errorPreview = Boolean(formData.imagen) && imagenConError === formData.imagen;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const imagenUrl = String(formData.imagen || '').trim();
    if (!/^https?:\/\//i.test(imagenUrl)) {
      alert('Por favor ingresa una URL externa válida que comience con https:// o http://');
      return;
    }
    const funcionGuardar = onSubmit || alGuardar;
    if (funcionGuardar) {
      funcionGuardar(e);
    }
  };

  const handlePrecioChange = (e) => {
    const valorLimpio = e.target.value.replace(/\D/g, '');
    setFormData((prev) => ({ ...prev, precio: valorLimpio }));
  };

  const precioFormateado =
    formData.precio !== undefined && formData.precio !== ''
      ? Number(String(formData.precio).replace(/\D/g, '')).toLocaleString('es-CL')
      : '';

  const categoriaVal = NOMBRES_CATEGORIAS.includes(formData.categoria)
    ? formData.categoria
    : NOMBRES_CATEGORIAS[0];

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
          padding: '28px 32px',
          width: '100%',
          maxWidth: '520px',
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
          color: '#ffffff'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h3 style={{ margin: 0, fontSize: '1.35rem', fontWeight: '800', color: '#ffffff' }}>
            {esEdicion ? '✏️ Editar Juego' : '➕ Nuevo Juego'}
          </h3>
          <button
            type="button"
            onClick={alCerrar}
            style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.3rem', cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
            <div>
              <label style={labelEstiloGamer}>Código</label>
              <input
                type="text"
                value={formData.codigo || ''}
                onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                placeholder="GZ-0016"
                style={inputEstiloGamer}
                required
              />
            </div>

            <div>
              <label style={labelEstiloGamer}>Título del Juego</label>
              <input
                type="text"
                value={formData.titulo || formData.nombre || ''}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value, nombre: e.target.value })}
                placeholder="Ej: God of War Ragnarök"
                style={inputEstiloGamer}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelEstiloGamer}>Categoría</label>
              <select
                value={categoriaVal}
                onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                style={inputEstiloGamer}
                required
              >
                {NOMBRES_CATEGORIAS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelEstiloGamer}>Plataforma</label>
              <input
                type="text"
                value={formData.plataforma || ''}
                onChange={(e) => setFormData({ ...formData, plataforma: e.target.value })}
                placeholder="Ej: PC / PS5 / Xbox"
                style={inputEstiloGamer}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelEstiloGamer}>Precio ($ CLP)</label>
              <input
                type="text"
                value={precioFormateado}
                onChange={handlePrecioChange}
                placeholder="49.990"
                style={inputEstiloGamer}
                required
              />
            </div>

            <div>
              <label style={labelEstiloGamer}>Stock Disponible</label>
              <input
                type="number"
                min="0"
                value={formData.stock !== undefined ? formData.stock : ''}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                placeholder="10"
                style={inputEstiloGamer}
                required
              />
            </div>
          </div>

          <div>
            <label style={labelEstiloGamer}>Descripción Completa</label>
            <textarea
              rows="3"
              value={formData.descripcion || ''}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              placeholder="Sinopsis, características principales y detalles del juego..."
              style={{
                ...inputEstiloGamer,
                resize: 'vertical',
                minHeight: '80px',
                fontFamily: 'inherit'
              }}
              required
            />
          </div>

          <div>
            <label style={labelEstiloGamer}>🔗 URL Externa de Portada (HTTPS)</label>
            <input
              type="url"
              value={formData.imagen || ''}
              onChange={(e) => setFormData({ ...formData, imagen: e.target.value })}
              placeholder="https://shared.akamai.steamstatic.com/..."
              style={inputEstiloGamer}
              required
            />

            <div
              style={{
                marginTop: '12px',
                padding: '12px',
                borderRadius: '10px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                display: 'flex',
                alignItems: 'center',
                gap: '14px'
              }}
            >
              <img
                src={formData.imagen || FALLBACK_GAME_IMAGE}
                alt="Vista previa en vivo"
                onError={(e) => {
                  setImagenConError(formData.imagen);
                  e.currentTarget.src = FALLBACK_GAME_IMAGE;
                }}
                style={{
                  width: '120px',
                  height: '72px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  border: `2px solid ${errorPreview ? '#f59e0b' : '#0070f3'}`,
                  flexShrink: 0
                }}
              />
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', lineHeight: '1.4' }}>
                <strong style={{ color: '#e2e8f0', display: 'block', marginBottom: '2px' }}>
                  Vista previa en vivo
                </strong>
                {!formData.imagen
                  ? 'Ingresa una URL HTTPS externa para previsualizar la carátula.'
                  : errorPreview
                  ? 'No se pudo cargar esa URL; se muestra la imagen de respaldo.'
                  : 'Imagen externa cargada correctamente.'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
            <button
              type="button"
              onClick={alCerrar}
              style={{
                padding: '10px 22px',
                border: 'none',
                borderRadius: '8px',
                backgroundColor: '#3b475d',
                color: '#ffffff',
                cursor: 'pointer',
                fontWeight: '700'
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={{
                padding: '10px 26px',
                border: 'none',
                borderRadius: '8px',
                backgroundColor: '#0070f3',
                color: '#ffffff',
                cursor: 'pointer',
                fontWeight: '800'
              }}
            >
              Guardar Juego
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalProducto;
