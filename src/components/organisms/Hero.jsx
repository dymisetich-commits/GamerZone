import React, { useState, useEffect } from 'react';
import { handleImageError, productosData } from '../../data/productosData';

const Hero = ({ onVerCatalogo }) => {
  const [imagenActual, setImagenActual] = useState(0);

  const banners = [
    {
      titulo: 'Elden Ring',
      imagen: productosData[4].imagen
    },
    {
      titulo: 'The Legend of Zelda: Tears of the Kingdom',
      imagen: productosData[8].imagen
    },
    {
      titulo: 'God of War Ragnarök',
      imagen: productosData[5].imagen
    },
    {
      titulo: 'Cyberpunk 2077',
      imagen: productosData[2].imagen
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setImagenActual((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const siguienteImagen = () => {
    setImagenActual((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  };

  const anteriorImagen = () => {
    setImagenActual((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  return (
    <section className="hero" id="home">
      <div className="hero-text">
        <span className="hero-pill">🎮 CATÁLOGO DIGITAL 100% OFICIAL</span>
        <h2>TIENDA GAMER</h2>
        <p>
          Encuentra los mejores títulos para PlayStation, Xbox, Nintendo Switch y PC con entrega inmediata y boleta electrónica al instante.
        </p>
        {onVerCatalogo ? (
          <button type="button" onClick={onVerCatalogo} className="btn-primary hero-cta">
            Explorar catálogo completo →
          </button>
        ) : (
          <a href="#productos-destacados" className="btn-primary hero-cta">
            Ver catálogo
          </a>
        )}
      </div>

      <div className="hero-image">
        <div className="carousel">
          <div className="carousel-slide active">
            <img
              src={banners[imagenActual].imagen}
              alt={banners[imagenActual].titulo}
              onError={handleImageError}
            />
            <div className="carousel-caption">{banners[imagenActual].titulo}</div>
          </div>
          <button
            type="button"
            className="carousel-btn prev"
            onClick={anteriorImagen}
            aria-label="Imagen anterior"
          >
            &#10094;
          </button>
          <button
            type="button"
            className="carousel-btn next"
            onClick={siguienteImagen}
            aria-label="Imagen siguiente"
          >
            &#10095;
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
