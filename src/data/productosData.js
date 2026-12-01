export const FALLBACK_GAME_IMAGE =
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80';

export const handleImageError = (e) => {
  const img = e?.currentTarget;
  if (!img) return;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = FALLBACK_GAME_IMAGE;
};

export const CATEGORIAS_JUEGOS = [
  {
    id: 'Acción y Aventura',
    nombre: 'Acción y Aventura',
    icono: '⚔️',
    color: '#38bdf8',
    descripcion: 'Epopeyas cinematográficas, exploración y combates memorables.'
  },
  {
    id: 'RPG y Mundo Abierto',
    nombre: 'RPG y Mundo Abierto',
    icono: '🐉',
    color: '#a855f7',
    descripcion: 'Mundos vastos, progresión profunda y libertad total.'
  },
  {
    id: 'Shooters (FPS)',
    nombre: 'Shooters (FPS)',
    icono: '🎯',
    color: '#ef4444',
    descripcion: 'Acción en primera persona, precisión y arsenales épicos.'
  },
  {
    id: 'Lucha',
    nombre: 'Lucha',
    icono: '🥊',
    color: '#f59e0b',
    descripcion: 'Duelos competitivos, combos técnicos y torneos intensos.'
  },
  {
    id: 'Deportes y Carreras',
    nombre: 'Deportes y Carreras',
    icono: '🏎️',
    color: '#10b981',
    descripcion: 'Velocidad extrema, simulación deportiva y adrenalina pura.'
  },
  {
    id: 'Terror y Supervivencia',
    nombre: 'Terror y Supervivencia',
    icono: '🧟',
    color: '#f43f5e',
    descripcion: 'Tensión constante, gestión de recursos y survival horror.'
  },
  {
    id: 'Indie y Roguelike',
    nombre: 'Indie y Roguelike',
    icono: '💎',
    color: '#06b6d4',
    descripcion: 'Joyas independientes, desafíos rejugables y arte único.'
  }
];

export const NOMBRES_CATEGORIAS = CATEGORIAS_JUEGOS.map((c) => c.nombre);

export const productosData = [
  {
    id: 1,
    codigo: 'GZ-0001',
    titulo: 'NBA 2K27',
    categoria: 'Deportes y Carreras',
    plataforma: 'PC / PS5 / Xbox Series X',
    precio: 54990,
    stock: 18,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4356430/9152438fde7de9f4c20b4fd9072ba69f844dacab/header.jpg',
    descripcion: 'Siente la máxima emoción del baloncesto profesional con físicas ProPLAY de nueva generación, modos Mi CARRERA inmersivos y las máximas estrellas de la NBA compitiendo en la cima.'
  },
  {
    id: 2,
    codigo: 'GZ-0002',
    titulo: 'Borderlands 3',
    categoria: 'Shooters (FPS)',
    plataforma: 'PC / PS5 / Xbox',
    precio: 25990,
    stock: 14,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/397540/header.jpg',
    descripcion: 'El rey de los looter-shooters regresa con billones de armas y una aventura caótica a través de múltiples planetas. Detén a los fanáticos Calypso Twins en solitario o en cooperativo.'
  },
  {
    id: 3,
    codigo: 'GZ-0003',
    titulo: 'Cyberpunk 2077',
    categoria: 'RPG y Mundo Abierto',
    plataforma: 'PC / PS5 / Xbox Series X',
    precio: 29990,
    stock: 16,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg',
    descripcion: 'Explora Night City, una megalópolis obsesionada con el poder, el glamur y las modificaciones corporales. Asume el papel de V y forja tu propia leyenda ciberpunk.'
  },
  {
    id: 4,
    codigo: 'GZ-0004',
    titulo: 'Dragon Ball FighterZ',
    categoria: 'Lucha',
    plataforma: 'PC / PS4 / Xbox One',
    precio: 19990,
    stock: 20,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/678950/header.jpg',
    descripcion: 'Combates espectaculares en 2.5D con los guerreros Z más poderosos. Gráficos estilo anime idénticos a la serie, combos frenéticos y batallas por equipos de 3 contra 3.'
  },
  {
    id: 5,
    codigo: 'GZ-0005',
    titulo: 'Elden Ring',
    categoria: 'RPG y Mundo Abierto',
    plataforma: 'PC / Steam',
    precio: 44990,
    stock: 12,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg',
    descripcion: 'Un vasto RPG de acción en las Tierras Intermedias creado por Hidetaka Miyazaki y George R.R. Martin. Explora libremente a caballo, domina hechizos y derrota a semidioses.'
  },
  {
    id: 6,
    codigo: 'GZ-0006',
    titulo: 'God of War Ragnarök',
    categoria: 'Acción y Aventura',
    plataforma: 'PlayStation 5 / PC',
    precio: 49990,
    stock: 15,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2322010/header.jpg',
    descripcion: 'Kratos y Atreus deben viajar a cada uno de los Nueve Reinos en busca de respuestas mientras las fuerzas asgardianas se preparan para la batalla profetizada del Ragnarök.'
  },
  {
    id: 7,
    codigo: 'GZ-0007',
    titulo: 'Halo Infinite',
    categoria: 'Shooters (FPS)',
    plataforma: 'Xbox Series X / PC',
    precio: 34990,
    stock: 11,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1240440/header.jpg',
    descripcion: 'Ponte la armadura del Jefe Maestro en la campaña de Halo más ambiciosa hasta la fecha. Explora el anillo Halo Zeta y combate contra los Desterrados por la humanidad.'
  },
  {
    id: 8,
    codigo: 'GZ-0008',
    titulo: 'Hollow Knight: Silksong',
    categoria: 'Indie y Roguelike',
    plataforma: 'Nintendo Switch / PC / Xbox',
    precio: 24990,
    stock: 22,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1030300/header.jpg',
    descripcion: 'Juega como Hornet, princesa protectora de Hallownest, y avénturate en un reino totalmente nuevo gobernado por la seda y la canción con un arsenal de acrobacias mortales.'
  },
  {
    id: 9,
    codigo: 'GZ-0009',
    titulo: 'The Legend of Zelda: Tears of the Kingdom',
    categoria: 'Acción y Aventura',
    plataforma: 'Nintendo Switch',
    precio: 54990,
    stock: 9,
    imagen: 'https://upload.wikimedia.org/wikipedia/en/f/fb/The_Legend_of_Zelda_Tears_of_the_Kingdom_cover.jpg',
    descripcion: 'Una aventura épica a través de la tierra y los cielos de Hyrule. Aprovecha las nuevas habilidades de Link como Ultramano y Combinación para construir vehículos y armas únicas.'
  },
  {
    id: 10,
    codigo: 'GZ-0010',
    titulo: 'Forza Horizon 6',
    categoria: 'Deportes y Carreras',
    plataforma: 'Xbox Series X / PC',
    precio: 59990,
    stock: 17,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2483190/c53fe3362cc3267a5d34aca3e796b90963e0e23f/header_alt_assets_6.jpg',
    descripcion: 'Lidera expediciones increíbles por paisajes vibrantes y en constante evolución con conducción ilimitada al volante de cientos de los mejores superdeportivos del mundo.'
  },
  {
    id: 11,
    codigo: 'GZ-0011',
    titulo: 'Half-Life 3',
    categoria: 'Shooters (FPS)',
    plataforma: 'PC / Steam',
    precio: 59990,
    stock: 4,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/546560/header.jpg',
    descripcion: 'La esperada continuación de la saga de ciencia ficción de Valve. Acompaña a Gordon Freeman y Alyx Vance en la misión definitiva contra la Alianza en el Borealis.'
  },
  {
    id: 12,
    codigo: 'GZ-0012',
    titulo: 'Project Zomboid',
    categoria: 'Terror y Supervivencia',
    plataforma: 'PC / Steam',
    precio: 14990,
    stock: 25,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/108600/header.jpg',
    descripcion: 'El simulador definitivo de supervivencia zombi. Construye tu refugio, cultiva, busca suministros y sobrevive el mayor tiempo posible en un apocalipsis implacable.'
  },
  {
    id: 13,
    codigo: 'GZ-0013',
    titulo: 'Resident Evil Requiem',
    categoria: 'Terror y Supervivencia',
    plataforma: 'PS5 / Xbox Series X / PC',
    precio: 59990,
    stock: 5,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3764200/ce5437442768e38eb575f205ab9397d0264017b0/header.jpg',
    descripcion: 'Una nueva entrega principal de survival horror de Capcom que regresa a los orígenes del terror atmosférico con Leon S. Kennedy y Grace Ashcroft enfrentando una nueva pesadilla biológica.'
  },
  {
    id: 14,
    codigo: 'GZ-0014',
    titulo: 'Tekken 7',
    categoria: 'Lucha',
    plataforma: 'PS4 / Xbox One / PC',
    precio: 19990,
    stock: 13,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/389730/header.jpg',
    descripcion: 'Descubre el épico desenlace del conflicto del clan Mishima. Combates 1v1 cargados de tensión, Rage Arts devastadores y un plantel icónico de luchadores.'
  },
  {
    id: 15,
    codigo: 'GZ-0015',
    titulo: 'The Binding of Isaac: Repentance',
    categoria: 'Indie y Roguelike',
    plataforma: 'PC / Switch / PS5',
    precio: 29990,
    stock: 19,
    imagen: 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1426300/header.jpg',
    descripcion: 'La expansión definitiva del aclamado roguelike. Cientos de nuevos objetos, personajes jugables, jefes aterradores y rutas secretas en las profundidades del sótano.'
  }
];

const parsePrecioNumerico = (precio) => {
  if (typeof precio === 'number' && !Number.isNaN(precio)) return precio;
  const num = Number(String(precio ?? '0').replace(/\D/g, ''));
  return Number.isNaN(num) ? 0 : num;
};

const esUrlExternaValida = (url) => {
  return typeof url === 'string' && /^https?:\/\//i.test(url.trim());
};

/**
 * Sincroniza el catálogo persistido en localStorage garantizando los 15 juegos,
 * categorías oficiales e imágenes 100% externas (migrando rutas locales /img/ si existieran).
 */
export const sincronizarCatalogoInicial = () => {
  try {
    const raw = localStorage.getItem('productosGamerZone');
    if (!raw) {
      localStorage.setItem('productosGamerZone', JSON.stringify(productosData));
      return productosData;
    }

    const guardados = JSON.parse(raw);
    if (!Array.isArray(guardados) || guardados.length === 0) {
      localStorage.setItem('productosGamerZone', JSON.stringify(productosData));
      return productosData;
    }

    const mapaPorTitulo = new Map(
      productosData.map((p) => [p.titulo.toLowerCase().trim(), p])
    );

    // Reparar imágenes locales o categorías antiguas si provienen de versiones previas
    let migrados = guardados.map((item, idx) => {
      const tituloNorm = String(item.titulo || item.nombre || '').toLowerCase().trim();
      const refBase =
        mapaPorTitulo.get(tituloNorm) ||
        productosData.find((p) => p.id === item.id) ||
        null;

      const categoriaValida = NOMBRES_CATEGORIAS.includes(item.categoria)
        ? item.categoria
        : (refBase?.categoria || 'Acción y Aventura');

      const imagenFinal = esUrlExternaValida(item.imagen)
        ? item.imagen
        : (refBase?.imagen || FALLBACK_GAME_IMAGE);

      return {
        ...item,
        codigo: item.codigo || refBase?.codigo || `GZ-${String(item.id || idx + 1).padStart(4, '0')}`,
        titulo: item.titulo || item.nombre || refBase?.titulo || 'Juego GamerZone',
        categoria: categoriaValida,
        plataforma: item.plataforma || refBase?.plataforma || 'Multiplataforma',
        precio: parsePrecioNumerico(item.precio),
        stock: item.stock !== undefined ? Number(item.stock) : (refBase?.stock ?? 10),
        imagen: imagenFinal,
        descripcion: item.descripcion || refBase?.descripcion || ''
      };
    });

    // Si estaba la semilla antigua de solo 2 juegos, completar los 15 juegos manteniendo cambios
    const esSemillaAntigua = migrados.length <= 2 && migrados.every((m) =>
      m.titulo.includes('Zelda') || m.titulo.includes('God of War')
    );
    if (esSemillaAntigua) {
      const titulosActuales = new Set(migrados.map((m) => m.titulo.toLowerCase().trim()));
      const faltantes = productosData.filter(
        (p) => !titulosActuales.has(p.titulo.toLowerCase().trim())
      );
      migrados = [...migrados, ...faltantes];
    }

    localStorage.setItem('productosGamerZone', JSON.stringify(migrados));
    return migrados;
  } catch (e) {
    console.error('Error al sincronizar catálogo GamerZone:', e);
    return productosData;
  }
};
