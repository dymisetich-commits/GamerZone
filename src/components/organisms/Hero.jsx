import React, { useEffect, useState } from 'react';
import { FALLBACK_GAME_IMAGE, handleImageError } from '../../data/productosData';

const Hero = ({ onVerCatalogo, productos = [] }) => {
  const [imagenActual, setImagenActual] = useState(0);
  const destacados = productos.slice(0, 4);

  useEffect(() => {
    if (destacados.length < 2) return undefined;
    const timer = setInterval(() => {
      setImagenActual((prev) => (prev + 1) % destacados.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [destacados.length]);

  const mover = (delta) => setImagenActual((prev) => (prev + delta + destacados.length) % destacados.length);

  return (
    <section className="hero" id="home">
      <div className="hero-text">
        <span className="hero-pill">🎮 CATÁLOGO DIGITAL</span>
        <h2>TIENDA GAMER</h2>
        <p>Encuentra juegos para PlayStation, Xbox, Nintendo Switch y PC.</p>
        <button type="button" onClick={onVerCatalogo} className="btn-primary hero-cta">
          Explorar catálogo completo →
        </button>
      </div>
      {destacados.length > 0 && (
        <div className="hero-image">
          <div className="carousel">
            <div className="carousel-slide active">
              <img
                src={destacados[imagenActual % destacados.length]?.imagen || FALLBACK_GAME_IMAGE}
                alt={destacados[imagenActual % destacados.length]?.titulo || 'Juego destacado'}
                onError={handleImageError}
              />
              <div className="carousel-caption">{destacados[imagenActual % destacados.length]?.titulo}</div>
            </div>
            {destacados.length > 1 && <>
              <button type="button" className="carousel-btn prev" onClick={() => mover(-1)} aria-label="Imagen anterior">&#10094;</button>
              <button type="button" className="carousel-btn next" onClick={() => mover(1)} aria-label="Imagen siguiente">&#10095;</button>
            </>}
          </div>
        </div>
      )}
    </section>
  );
};

export default Hero;
