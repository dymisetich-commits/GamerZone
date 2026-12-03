# GamerZone Frontend — React + Vite

Aplicación web de comercio electrónico de videojuegos construida con **React 19**, **Vite 8**, **Bootstrap 5** y arquitectura **Atomic Design**, conectada a la API REST de `../backend` (Spring Boot 3).

## Requisitos
- **Node.js 20+** y **npm**
- Backend corriendo en `http://localhost:8080` (configurable mediante `.env` con `VITE_API_URL`)

## Instalación y Scripts
```bash
# Instalar dependencias
npm install

# Ejecutar servidor de desarrollo (http://localhost:5173)
npm run dev

# Compilar build de producción
npm run build

# Ejecutar análisis estático ESLint
npm run lint

# Ejecutar pruebas unitarias con Karma + Jasmine + Coverage
npm test
```

## Estructura Principal (`src/`)
- `components/atoms/`: `Boton.jsx`, `Input.jsx`
- `components/molecules/`: tarjetas de productos, categorías, modales de boleta, dirección, autenticación y notificaciones
- `components/organisms/`: `Header.jsx`, `Hero.jsx`, `Carrito.jsx`, `Footer.jsx`
- `components/templates/`: `PlantillaPrincipal.jsx`
- `components/admin/`: `AdminSidebar.jsx`, `DashboardView.jsx`, `TablaUsuarios.jsx`, modales administrativos
- `pages/`: `Productos.jsx`, `DetalleProducto.jsx`, `Login.jsx`, `Registro.jsx`, `HistorialCompras.jsx`, `ConfiguracionUsuario.jsx`, `Nosotros.jsx`, `Blogs.jsx`, `Contacto.jsx`, `AdminDashboard.jsx`, `AdminLogin.jsx`
- `services/api.js`: cliente Axios REST con autenticación JWT (`Bearer`) almacenada solo en la sesión de la pestaña
- `test/`: pruebas unitarias Karma/Jasmine (`Header.spec.js`, `Footer.spec.js`, `Carrito.spec.js`, `Productos.spec.js`, `validaRut.spec.js`, `api.spec.js`)

## Dependencia del backend
La aplicación valida el catálogo contra `GET /api/productos` antes de mostrar la tienda. Si la API no responde, no muestra contenido local y ofrece reintentar la conexión. Al abrir o recargar la pestaña, vuelve a validar cualquier sesión con `GET /api/auth/me`; los tokens inválidos o no verificables se descartan. El frontend consulta periódicamente el catálogo mientras la pestaña está visible y se bloquea si el backend deja de responder.

El inicio de sesión y el registro solo se completan con respuestas de la API. La autorización efectiva de roles y operaciones CRUD reside en Spring Security en el backend; ocultar vistas o controles en el frontend no sustituye esa validación.
