# GamerZone Frontend — React + Vite (DSY1104)

Aplicación web de comercio electrónico de videojuegos construida con **React 19**, **Vite 8**, **Bootstrap 5** y arquitectura **Atomic Design**, conectada al backend REST independiente (`gamerzone-backend` en Spring Boot 3).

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
- `services/api.js`: cliente HTTP REST con autenticación JWT (`Bearer`) y respaldo automático offline si el backend no está activo
- `test/`: pruebas unitarias Karma/Jasmine (`Header.spec.js`, `Footer.spec.js`, `Carrito.spec.js`, `Productos.spec.js`, `validaRut.spec.js`, `api.spec.js`)
