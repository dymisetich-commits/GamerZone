import React, { useState, useEffect, useCallback } from 'react';

// Organismos
import Header from './components/organisms/Header';
import Hero from './components/organisms/Hero';
import Footer from './components/organisms/Footer';
import Carrito from './components/organisms/Carrito';

// Páginas
import Productos from './pages/Productos';
import DetalleProducto from './pages/DetalleProducto';
import Nosotros from './pages/Nosotros';
import Contacto from './pages/Contacto';
import Login from './pages/Login';
import Registro from './pages/Registro';
import HistorialCompras from './pages/HistorialCompras';
import ConfiguracionUsuario from './pages/ConfiguracionUsuario';
import AdminDashboard from './pages/AdminDashboard';

import { esUsuarioAdmin } from './utils/authStorage';
import { apiAuth, apiProductos, guardarToken, limpiarToken, obtenerToken } from './services/api';

import '@fortawesome/fontawesome-free/css/all.min.css';
import './App.css';

function App() {
  const [carrito, setCarrito] = useState([]);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);

  const [vistaActual, setVistaActual] = useState('home');
  const [seccionActiva, setSeccionActiva] = useState('home');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todas');

  const [productos, setProductos] = useState([]);
  const [cargandoCatalogo, setCargandoCatalogo] = useState(true);
  const [errorCatalogo, setErrorCatalogo] = useState('');
  const [backendDisponible, setBackendDisponible] = useState(false);
  const [inicializando, setInicializando] = useState(true);
  const [usuario, setUsuario] = useState(null);

  const [productoSeleccionado, setProductoSeleccionado] = useState(null);

  const refrescarDesdeBackend = useCallback(async () => {
    try {
      const productosApi = await apiProductos.listar();
      setProductos(Array.isArray(productosApi) ? productosApi : []);
      setErrorCatalogo('');
      setBackendDisponible(true);
      setCargandoCatalogo(false);
    } catch (err) {
      setProductos([]);
      setErrorCatalogo(err.message || 'No se pudo cargar el catálogo desde el servidor.');
      setBackendDisponible(false);
      setUsuario(null);
      setCargandoCatalogo(false);
      limpiarToken();
      setInicializando(false);
      return;
    }

    const token = obtenerToken();
    if (!token) {
      setUsuario(null);
    } else {
      try {
        const perfil = await apiAuth.me();
        if (perfil) setUsuario(perfil);
        else {
          limpiarToken();
          setUsuario(null);
        }
      } catch {
        limpiarToken();
        setUsuario(null);
      }
    }
    setInicializando(false);
  }, []);

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      if (activo) {
        await refrescarDesdeBackend();
      }
    };
    cargar();
    const intervalo = window.setInterval(() => {
      if (document.visibilityState === 'visible') cargar();
    }, 15000);
    const alVolver = () => {
      if (document.visibilityState === 'visible') cargar();
    };
    window.addEventListener('focus', alVolver);
    window.addEventListener('online', alVolver);
    return () => {
      activo = false;
      window.clearInterval(intervalo);
      window.removeEventListener('focus', alVolver);
      window.removeEventListener('online', alVolver);
    };
  }, [refrescarDesdeBackend]);

  const esAdmin = Boolean(
    obtenerToken() && esUsuarioAdmin(usuario)
  );

  const nombreUsuario =
    typeof usuario === 'object'
      ? usuario?.nombre || usuario?.usuario || usuario?.email
      : usuario;

  const agregarAlCarrito = (producto, cantidad = 1) => {
    const stockDisponible = Number(producto.stock ?? 0);
    if (stockDisponible <= 0) return;

    setCarrito((prev) => {
      const existe = prev.find((item) => item.id === producto.id);
      if (existe) {
        const nuevaCant = Math.min(stockDisponible, existe.cantidad + cantidad);
        return prev.map((item) =>
          item.id === producto.id ? { ...item, cantidad: nuevaCant } : item
        );
      }
      return [...prev, { ...producto, cantidad: Math.min(stockDisponible, cantidad) }];
    });
  };

  const actualizarCantidadCarrito = (id, delta) => {
    setCarrito((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const stockMax = Number(item.stock ?? 0);
          const nuevaCant = Math.min(stockMax, item.cantidad + delta);
          return nuevaCant > 0 ? { ...item, cantidad: nuevaCant } : null;
        })
        .filter(Boolean)
    );
  };

  const eliminarDelCarrito = (id) => {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  };

  const vaciarCarrito = () => setCarrito([]);

  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  const handleVerDetalle = (producto) => {
    setProductoSeleccionado(producto);
    navegarA('detalle-producto');
  };

  const handleIngresarAdmin = () => {
    setVistaActual('admin');
    setSeccionActiva('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthExitoso = (datosUsuario, token = null) => {
    if (token) {
      guardarToken(token);
    }

    let objetoUsuario =
      typeof datosUsuario === 'object'
        ? { ...datosUsuario }
        : { nombre: datosUsuario, email: datosUsuario };

    if (!token) return;

    const esAdminDetectado = esUsuarioAdmin(objetoUsuario);

    setUsuario(objetoUsuario);
    if (esAdminDetectado) {
      setVistaActual('admin');
      setSeccionActiva('admin');
    } else {
      navegarA('home');
    }
  };

  const handleCerrarSesion = () => {
    setUsuario(null);
    limpiarToken();
    refrescarDesdeBackend();
    navegarA('home');
  };

  const navegarA = (nuevaVista, idSeccion = null) => {
    if (!backendDisponible && nuevaVista !== 'home') return;
    setVistaActual(nuevaVista);
    setSeccionActiva(idSeccion || nuevaVista);

    setTimeout(() => {
      const elemento = document.getElementById(idSeccion || nuevaVista);

      if (elemento) {
        const headerOffset = 68;
        const elementPosition = elemento.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 120);
  };

  const handleExplorarCategoriaDesdeHome = (categoria) => {
    setCategoriaSeleccionada(categoria || 'Todas');
    navegarA('productos', 'seccion-categorias');
  };

  useEffect(() => {
    if (vistaActual !== 'home') return;

    const handleScroll = () => {
      const contactoEl = document.getElementById('contacto');
      const puntoGatillo = 300;

      if (contactoEl && contactoEl.getBoundingClientRect().top <= puntoGatillo) {
        setSeccionActiva('contacto');
      } else {
        setSeccionActiva('home');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [vistaActual]);

  if (inicializando || !backendDisponible) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeContent: 'center', padding: 24, background: '#0b1020', color: '#fff', textAlign: 'center' }}>
        <h1>{inicializando ? 'Conectando con GamerZone' : 'Servicio temporalmente no disponible'}</h1>
        <p>{inicializando ? 'Validando catálogo y sesión con el backend…' : errorCatalogo || 'No se pudo validar el backend.'}</p>
        {!inicializando && <button type="button" onClick={() => { setInicializando(true); refrescarDesdeBackend(); }}>Reintentar conexión</button>}
      </main>
    );
  }

  if (vistaActual === 'admin') {
    return (
      <AdminDashboard
        navegarA={navegarA}
        alCerrarSesion={handleCerrarSesion}
        usuarioActual={nombreUsuario || 'Administrador'}
        alAutenticar={handleAuthExitoso}
      />
    );
  }

  return (
    <div className="gz-app-shell">
      <Header
        cantidadCarrito={totalItems}
        abrirCarrito={() => setMostrarCarrito(true)}
        seccionActiva={seccionActiva}
        navegarA={navegarA}
        usuario={usuario}
        nombreUsuario={nombreUsuario}
        esAdmin={esAdmin}
        cerrarSesion={handleCerrarSesion}
        alIngresarAdmin={handleIngresarAdmin}
      />

      <main className="gz-main-full">
        {vistaActual === 'productos' ? (
          <Productos
            productos={productos}
            cargando={cargandoCatalogo}
            error={errorCatalogo}
            agregarAlCarrito={agregarAlCarrito}
            verDetalle={handleVerDetalle}
            categoriaInicial={categoriaSeleccionada}
            onCambiarCategoria={setCategoriaSeleccionada}
          />
        ) : vistaActual === 'detalle-producto' ? (
          <DetalleProducto
            producto={productoSeleccionado}
            alAgregarAlCarrito={agregarAlCarrito}
            volverAProductos={() => navegarA('productos')}
          />
        ) : vistaActual === 'nosotros' ? (
          <Nosotros />
        ) : vistaActual === 'historial' ? (
          <HistorialCompras
            usuario={usuario}
            irATienda={() => navegarA('productos')}
          />
        ) : vistaActual === 'configuracion' ? (
          <ConfiguracionUsuario
            usuario={usuario}
            alActualizarUsuario={() => {
              refrescarDesdeBackend();
            }}
          />
        ) : vistaActual === 'login' ? (
          <Login
            irARegistro={() => navegarA('registro')}
            alIniciarSesion={handleAuthExitoso}
          />
        ) : vistaActual === 'registro' ? (
          <Registro
            irALogin={() => navegarA('login')}
            alRegistrar={handleAuthExitoso}
          />
        ) : (
          <>
            <div className="gz-hero-wrapper">
              <Hero productos={productos} onVerCatalogo={() => navegarA('productos')} />
            </div>
            <Productos
              productos={productos}
              cargando={cargandoCatalogo}
              error={errorCatalogo}
              limite={5}
              agregarAlCarrito={agregarAlCarrito}
              verCatalogoCompleto={() => {
                setCategoriaSeleccionada('Todas');
                navegarA('productos');
              }}
              verDetalle={handleVerDetalle}
              onExplorarCategoria={handleExplorarCategoriaDesdeHome}
            />

            <div id="contacto">
              <Contacto />
            </div>
          </>
        )}
      </main>

      <Footer navegarA={navegarA} />

      {mostrarCarrito && (
        <Carrito
          carrito={carrito}
          cerrarCarrito={() => setMostrarCarrito(false)}
          eliminarDelCarrito={eliminarDelCarrito}
          actualizarCantidad={actualizarCantidadCarrito}
          vaciarCarrito={vaciarCarrito}
          usuario={usuario}
          irALogin={() => navegarA('login')}
          irARegistro={() => navegarA('registro')}
          onCompraCompletada={() => {
            refrescarDesdeBackend();
          }}
        />
      )}
    </div>
  );
}

export default App;
