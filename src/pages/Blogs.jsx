import React, { useState } from 'react';
import { FALLBACK_GAME_IMAGE, handleImageError, productosData } from '../data/productosData';

const blogsData = [
  {
    id: 1,
    titulo: 'Los lanzamientos más esperados de la temporada',
    fecha: '12 de Octubre',
    resumen: 'Descubre los títulos que cambiarán la industria este año, desde RPGs masivos hasta indies deslumbrantes.',
    contenido:
      'La temporada gamer trae estrenos inolvidables en PC y consolas de nueva generación. Títulos como Cyberpunk 2077, Elden Ring y Resident Evil Requiem lideran las listas de los más jugados gracias a sus mundos abiertos, narrativas inmersivas y soporte técnico optimizado.',
    imagen: productosData[2].imagen,
    autor: 'GamerZone Team'
  },
  {
    id: 2,
    titulo: '¿Por qué Hollow Knight: Silksong causa tanto furor?',
    fecha: '05 de Octubre',
    resumen: 'Analizamos la espera de uno de los juegos independientes más anticipados de los últimos tiempos.',
    contenido:
      'Con Hornet como protagonista, Silksong eleva el combate acrobático, la exploración metroidvania y el diseño artístico hecho a mano a un nuevo estándar dentro del género indie y roguelike.',
    imagen: productosData[7].imagen,
    autor: 'Admin'
  },
  {
    id: 3,
    titulo: 'La evolución de GamerZone: Pasión por el gaming en Chile',
    fecha: '28 de Septiembre',
    resumen: 'Conoce cómo nuestra comunidad creció hasta ofrecer catálogo inmediato, boleta electrónica y soporte 24/7.',
    contenido:
      'Desde nuestros inicios en 2026, en GamerZone apostamos por entregar licencias digitales oficiales, precios justos en pesos chilenos y una experiencia rápida tanto para jugadores casuales como competitivos.',
    imagen: FALLBACK_GAME_IMAGE,
    autor: 'GamerZone Team'
  }
];

const Blogs = () => {
  const [blogActivo, setBlogActivo] = useState(null);

  return (
    <section className="seccion-blogs" id="blogs">
      <div className="gz-container">
        <h2 className="titulo-seccion">Últimas Noticias & Blogs</h2>
        <div className="grid-blogs">
          {blogsData.map((blog) => (
            <article className="card-blog" key={blog.id}>
              <div className="blog-img-container">
                <img
                  src={blog.imagen}
                  alt={blog.titulo}
                  loading="lazy"
                  onError={handleImageError}
                />
              </div>
              <div className="blog-contenido">
                <span className="blog-fecha">{blog.fecha} | Por {blog.autor}</span>
                <h4>{blog.titulo}</h4>
                <p>{blog.resumen}</p>
                <button
                  type="button"
                  onClick={() => setBlogActivo(blog)}
                  className="btn-leer-mas"
                  style={{ background: 'none', border: 'none', padding: 0, textAlign: 'left', cursor: 'pointer' }}
                >
                  Leer más →
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {blogActivo && (
        <div className="modal-overlay" style={{ justifyContent: 'center', zIndex: 3000 }} onClick={() => setBlogActivo(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#0f172a',
              border: '1px solid #38bdf8',
              borderRadius: '16px',
              maxWidth: '580px',
              width: '92%',
              overflow: 'hidden',
              color: '#f8fafc',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)'
            }}
          >
            <img
              src={blogActivo.imagen}
              alt={blogActivo.titulo}
              onError={handleImageError}
              style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block' }}
            />
            <div style={{ padding: '24px' }}>
              <span style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: '700' }}>
                {blogActivo.fecha} • {blogActivo.autor}
              </span>
              <h3 style={{ margin: '8px 0 12px 0', fontSize: '1.35rem', color: '#ffffff' }}>
                {blogActivo.titulo}
              </h3>
              <p style={{ color: '#cbd5e1', lineHeight: '1.6', fontSize: '0.95rem', marginBottom: '20px' }}>
                {blogActivo.contenido}
              </p>
              <button
                type="button"
                onClick={() => setBlogActivo(null)}
                className="btn-primary"
                style={{ width: 'auto', padding: '10px 22px' }}
              >
                Cerrar artículo
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Blogs;
