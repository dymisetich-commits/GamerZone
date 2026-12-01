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
import Blogs from './pages/Blogs';
import Contacto from './pages/Contacto';
import Login from './pages/Login';
import Registro from './pages/Registro';
import HistorialCompras from './pages/HistorialCompras';
import ConfiguracionUsuario from './pages/ConfiguracionUsuario';
import AdminDashboard from './pages/AdminDashboard';

import { sincronizarCatalogoInicial } from './data/productosData';
import { esUsuarioAdmin, obtenerUsuariosSincronizados } from './utils/authStorage';
import { apiAuth, apiProductos, guardarToken, limpiarToken, obtenerToken } from './services/api';

import '@fortawesome/fontawesome-free/css/all.min.css';
import './App.css';

function App() {
  const [carrito, setCarrito] = useState([]);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);

  const [vistaActual, setVistaActual] = useState('home');
  const [seccionActiva, setSeccionActiva] = useState('home');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todas');

  const [productos, setProductos] = useState(() => sincronizarCatalogoInicial());

  const [usuario, setUsuario] = useState(() => {
    try {
      const sesionRaw = localStorage.getItem('usuarioGamerZone');
      if (!sesionRaw) return null;
      const parsed = JSON.parse(sesionRaw);
      return typeof parsed === 'object' ? parsed : { nombre: parsed };
    } catch {
      return null;
    }
  });

  const [productoSeleccionado, setProductoSeleccionado] = useState(null);

  const sincronizarTodo = useCallback(() => {
    try {
      obtenerUsuariosSincronizados();
      setProductos(sincronizarCatalogoInicial());

      const sesionRaw = localStorage.getItem('usuarioGamerZone');
      const esAdminAuth = localStorage.getItem('adminAutenticadoGamerZone') === 'true';

      if (sesionRaw) {
        let userObj = JSON.parse(sesionRaw);
        if (typeof userObj !== 'object') {
          userObj = { nombre: userObj };
        }
        if (esAdminAuth) {
          userObj.esAdmin = true;
          userObj.rol = 'admin';
        }
        setUsuario(userObj);
      } else if (esAdminAuth) {
        setUsuario({
          nombre: 'Administrador',
          email: 'admin@gamerzone.cl',
          rol: 'admin',
          esAdmin: true
        });
      } else {
        setUsuario(null);
      }
    } catch (e) {
      console.error('Error al sincronizar estado global:', e);
    }
  }, []);

  const refrescarDesdeBackend = useCallback(async () => {
    try {
      const productosApi = await apiProductos.listar();
      if (Array.isArray(productosApi) && productosApi.length > 0) {
        setProductos(productosApi);
        localStorage.setItem('productosGamerZone', JSON.stringify(productosApi));
      }
    } catch {
      // Si el backend no está levantado, mantener catálogo local sincronizado
    }

    const token = obtenerToken();
    if (token) {
      try {
        const perfil = await apiAuth.me();
        if (perfil) {
          localStorage.setItem('usuarioGamerZone', JSON.stringify(perfil));
          if (esUsuarioAdmin(perfil)) {
            localStorage.setItem('adminAutenticadoGamerZone', 'true');
          } else {
            localStorage.removeItem('adminAutenticadoGamerZone');
          }
          setUsuario(perfil);
        }
      } catch (err) {
        if (err && (err.status === 401 || err.status === 403)) {
          limpiarToken();
          localStorage.removeItem('usuarioGamerZone');
          localStorage.removeItem('adminAutenticadoGamerZone');
          setUsuario(null);
        }
      }
    }
  }, []);

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      if (activo) {
        await refrescarDesdeBackend();
      }
    };
    cargar();
    window.addEventListener('storage', sincronizarTodo);
    return () => {
      activo = false;
      window.removeEventListener('storage', sincronizarTodo);
    };
  }, [sincronizarTodo, refrescarDesdeBackend]);

  const esAdmin = Boolean(
    esUsuarioAdmin(usuario) ||
      localStorage.getItem('adminAutenticadoGamerZone') === 'true'
  );

  const nombreUsuario =
    typeof usuario === 'object'
      ? usuario?.nombre || usuario?.usuario || usuario?.email
      : usuario;

  const agregarAlCarrito = (producto, cantidad = 1) => {
    const stockDisponible = producto.stock !== undefined ? Number(producto.stock) : 99;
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
          const stockMax = item.stock !== undefined ? Number(item.stock) : 99;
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
    sincronizarTodo();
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

    if (!token) {
      const lista = obtenerUsuariosSincronizados();
      const coincidencia = lista.find(
        (u) =>
          (u.email && u.email.toLowerCase() === (objetoUsuario.email || '').toLowerCase()) ||
          (u.nombre && u.nombre.toLowerCase() === (objetoUsuario.nombre || '').toLowerCase())
      );
      if (coincidencia) {
        objetoUsuario = { ...objetoUsuario, ...coincidencia };
      }
    }

    const esAdminDetectado = esUsuarioAdmin(objetoUsuario);

    if (esAdminDetectado) {
      objetoUsuario.esAdmin = true;
      objetoUsuario.rol = 'admin';
      localStorage.setItem('adminAutenticadoGamerZone', 'true');
    } else {
      localStorage.removeItem('adminAutenticadoGamerZone');
    }

    setUsuario(objetoUsuario);
    localStorage.setItem('usuarioGamerZone', JSON.stringify(objetoUsuario));

    if (esAdminDetectado) {
      sincronizarTodo();
      setVistaActual('admin');
      setSeccionActiva('admin');
    } else {
      navegarA('home');
    }
  };

  const handleCerrarSesion = () => {
    setUsuario(null);
    limpiarToken();
    localStorage.removeItem('usuarioGamerZone');
    localStorage.removeItem('adminAutenticadoGamerZone');
    sincronizarTodo();
    navegarA('home');
  };

  const navegarA = (nuevaVista, idSeccion = null) => {
    sincronizarTodo();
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
      const blogsEl = document.getElementById('blogs');
      const contactoEl = document.getElementById('contacto');
      const puntoGatillo = 300;

      if (contactoEl && contactoEl.getBoundingClientRect().top <= puntoGatillo) {
        setSeccionActiva('contacto');
      } else if (blogsEl && blogsEl.getBoundingClientRect().top <= puntoGatillo) {
        setSeccionActiva('blogs');
      } else {
        setSeccionActiva('home');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [vistaActual]);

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
            usuario={nombreUsuario}
            alActualizarUsuario={(nuevoNombre) => {
              setUsuario((prev) =>
                typeof prev === 'object' && prev !== null
                  ? { ...prev, nombre: nuevoNombre }
                  : nuevoNombre
              );
              sincronizarTodo();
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
              <Hero onVerCatalogo={() => navegarA('productos')} />
            </div>
            <Productos
              productos={productos}
              limite={5}
              agregarAlCarrito={agregarAlCarrito}
              verCatalogoCompleto={() => {
                setCategoriaSeleccionada('Todas');
                navegarA('productos');
              }}
              verDetalle={handleVerDetalle}
              onExplorarCategoria={handleExplorarCategoriaDesdeHome}
            />

            <div id="blogs">
              <Blogs />
            </div>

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
            sincronizarTodo();
            refrescarDesdeBackend();
          }}
        />
      )}
    </div>
  );
}

export default App;
