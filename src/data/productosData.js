export const FALLBACK_GAME_IMAGE = '/img/gamer zone1.jpg';

export const handleImageError = (event) => {
  const image = event?.currentTarget;
  if (!image || image.dataset.fallbackApplied) return;
  image.dataset.fallbackApplied = '1';
  image.src = FALLBACK_GAME_IMAGE;
};

export const CATEGORIAS_JUEGOS = [
  { id: 'Acción y Aventura', nombre: 'Acción y Aventura', icono: '⚔️', color: '#38bdf8', descripcion: 'Aventura y combates.' },
  { id: 'RPG y Mundo Abierto', nombre: 'RPG y Mundo Abierto', icono: '🐉', color: '#a855f7', descripcion: 'Mundos abiertos y progresión.' },
  { id: 'Shooters (FPS)', nombre: 'Shooters (FPS)', icono: '🎯', color: '#ef4444', descripcion: 'Acción en primera persona.' },
  { id: 'Lucha', nombre: 'Lucha', icono: '🥊', color: '#f59e0b', descripcion: 'Combates y torneos.' },
  { id: 'Deportes y Carreras', nombre: 'Deportes y Carreras', icono: '🏎️', color: '#10b981', descripcion: 'Deportes y velocidad.' },
  { id: 'Terror y Supervivencia', nombre: 'Terror y Supervivencia', icono: '🧟', color: '#f43f5e', descripcion: 'Terror y supervivencia.' },
  { id: 'Indie y Roguelike', nombre: 'Indie y Roguelike', icono: '💎', color: '#06b6d4', descripcion: 'Juegos independientes.' }
];

export const NOMBRES_CATEGORIAS = CATEGORIAS_JUEGOS.map(({ nombre }) => nombre);
