import React, { useState, useMemo, useEffect, useCallback } from 'react';
import AdminSidebar from '../components/admin/AdminSidebar';
import ModalUsuario from '../components/admin/ModalUsuario';
import ModalProducto from '../components/admin/ModalProducto';
import ModalDetalleBoleta from '../components/admin/ModalDetalleBoleta';
import ModalMensajeAdmin from '../components/admin/ModalMensajeAdmin';
import AdminLogin from './AdminLogin';

import DashboardView from '../components/admin/DashboardView';
import TablaUsuarios from '../components/admin/TablaUsuarios';
import ModalBoletasCliente from '../components/admin/ModalBoletasCliente';

import {
  FALLBACK_GAME_IMAGE,
  NOMBRES_CATEGORIAS,
  handleImageError,
  sincronizarCatalogoInicial
} from '../data/productosData';
import {
  obtenerUsuariosSincronizados,
  guardarUsuariosSincronizados,
  esUsuarioAdmin,
  esAdminPrincipalProtegido,
  coincidePeriodoBoleta,
  esBoletaActiva
} from '../utils/authStorage';
import { descargarBoletaPDF } from '../utils/boletaPdf';
import { apiBoletas, apiProductos, apiUsuarios, limpiarToken, obtenerToken } from '../services/api';

const obtenerCodigoProducto = (prod, index = 0) => {
  if (prod && prod.codigo && String(prod.codigo).trim().length > 0) {
    return prod.codigo;
  }
  const num = prod?.id || index + 1;
  return `GZ-${String(num).padStart(4, '0')}`;
};

const parsePrecioLimpio = (precio) => {
  if (typeof precio === 'number' && !Number.isNaN(precio)) return precio;
  const num = Number(String(precio ?? '0').replace(/\D/g, ''));
  return Number.isNaN(num) ? 0 : num;
};

const formatearMonedaCLP = (precio) => {
  const monto = parsePrecioLimpio(precio);
  return `$${monto.toLocaleString('es-CL')}`;
};

const obtenerEstadoStock = (stockInput) => {
  const stock = parsePrecioLimpio(stockInput);
  if (stock <= 5) {
    return {
      clave: 'critico',
      etiqueta: stock === 0 ? 'AGOTADO' : 'STOCK CRÍTICO',
      colorTexto: '#fca5a5',
      colorBg: 'rgba(239, 68, 68, 0.2)',
      colorBorde: '#ef4444'
    };
  }
  if (stock <= 15) {
    return {
      clave: 'porAgotar',
      etiqueta: 'POR AGOTAR',
      colorTexto: '#fde047',
      colorBg: 'rgba(245, 158, 11, 0.2)',
      colorBorde: '#f59e0b'
    };
  }
  return {
    clave: 'optimo',
    etiqueta: 'STOCK ÓPTIMO',
    colorTexto: '#86efac',
    colorBg: 'rgba(16, 185, 129, 0.2)',
    colorBorde: '#10b981'
  };
};

const obtenerIdBoleta = (b, idx = 0) =>
  String(b?.numBoleta || b?.idBoleta || b?.id || 100000 + idx);

const leerHistorialCompras = () => {
  const ordenesRaw =
    localStorage.getItem('historialComprasGamerZone') ||
    localStorage.getItem('comprasGamerZone') ||
    localStorage.getItem('boletasGamerZone') ||
    localStorage.getItem('ordenesGamerZone');
  if (!ordenesRaw) return [];
  try {
    const ordenes = JSON.parse(ordenesRaw);
    return Array.isArray(ordenes) ? ordenes : [];
  } catch (e) {
    console.error('Error al parsear historial de compras:', e);
    return [];
  }
};

const AdminDashboard = ({ navegarA, alCerrarSesion, usuarioActual, alAutenticar }) => {
  const [esAdminAutenticado, setEsAdminAutenticado] = useState(() => {
    return localStorage.getItem('adminAutenticadoGamerZone') === 'true';
  });

  const [tabActiva, setTabActiva] = useState('dashboard');
  const [subTabUsuarios, setSubTabUsuarios] = useState('clientes');
  const [filtroEstadoStock, setFiltroEstadoStock] = useState('todos');
  const [filtroPeriodoBoletas, setFiltroPeriodoBoletas] = useState('todos');
  const [busquedaBoletas, setBusquedaBoletas] = useState('');

  const [productos, setProductos] = useState(() => sincronizarCatalogoInicial());
  const [usuarios, setUsuarios] = useState(() => obtenerUsuariosSincronizados());
  const [historialCompras, setHistorialCompras] = useState(() => leerHistorialCompras());

  const [modalProductoOpen, setModalProductoOpen] = useState(false);
  const [productoEditar, setProductoEditar] = useState(null);
  const [formDataProducto, setFormDataProducto] = useState({
    codigo: '',
    titulo: '',
    nombre: '',
    categoria: NOMBRES_CATEGORIAS[0],
    plataforma: 'PC / PS5 / Xbox',
    precio: '',
    stock: 10,
    imagen: '',
    descripcion: ''
  });

  const [modalUsuarioOpen, setModalUsuarioOpen] = useState(false);
  const [usuarioEditar, setUsuarioEditar] = useState(null);
  const [formDataUsuario, setFormDataUsuario] = useState({
    rut: '',
    nombre: '',
    email: '',
    direccion: '',
    region: 'Región Metropolitana de Santiago',
    provincia: 'Santiago',
    comuna: 'Providencia',
    password: '',
    confirmarPassword: '',
    bloqueado: false,
    rol: 'usuario'
  });

  const [modalBoletasCliente, setModalBoletasCliente] = useState({ open: false, cliente: null, boletas: [] });
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);
  const [modalMensaje, setModalMensaje] = useState({ open: false, tipo: 'info', titulo: '', mensaje: '', onConfirmar: null });

  const usuarioSesionObj = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('usuarioGamerZone') || 'null');
    } catch {
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esAdminAutenticado, tabActiva, usuarios]);

  const cargarDatos = useCallback(async () => {
    if (obtenerToken() && esAdminAutenticado) {
      try {
        const [prodsApi, usrsApi, bolsApi] = await Promise.all([
          apiProductos.listar(),
          apiUsuarios.listar(),
          apiBoletas.listarTodas()
        ]);
        if (Array.isArray(prodsApi)) {
          setProductos(prodsApi);
          localStorage.setItem('productosGamerZone', JSON.stringify(prodsApi));
        }
        if (Array.isArray(usrsApi)) {
          setUsuarios(usrsApi);
        }
        if (Array.isArray(bolsApi)) {
          setHistorialCompras(bolsApi);
        }
        return;
      } catch (err) {
        if (!err?.esErrorRed) {
          console.error('Error al cargar datos desde backend:', err);
        }
      }
    }

    setProductos(sincronizarCatalogoInicial());
    setHistorialCompras(leerHistorialCompras());
    setUsuarios(obtenerUsuariosSincronizados());
  }, [esAdminAutenticado]);

  useEffect(() => {
    if (!esAdminAutenticado) return;
    let activo = true;
    const init = async () => {
      if (activo) {
        await cargarDatos();
      }
    };
    init();
    return () => {
      activo = false;
    };
  }, [esAdminAutenticado, cargarDatos]);

  const handleCambiarTab = (nuevaTab) => {
    setTabActiva(nuevaTab);
    cargarDatos();
  };

  const boletasFiltradasAdmin = useMemo(() => {
    const q = busquedaBoletas.trim().toLowerCase();
    return historialCompras.filter((orden, idx) => {
      if (!coincidePeriodoBoleta(orden, filtroPeriodoBoletas)) return false;
      if (!q) return true;

      const num = obtenerIdBoleta(orden, idx).toLowerCase();
      const cliente = String(orden.usuario || orden.cliente || orden.nombreCliente || orden.datosEntrega?.nombre || '').toLowerCase();
      const email = String(orden.email || orden.datosEntrega?.email || '').toLowerCase();
      const juegos = (orden.productos || orden.items || [])
        .map((p) => String(p.titulo || p.nombre || '').toLowerCase())
        .join(' ');

      return num.includes(q) || cliente.includes(q) || email.includes(q) || juegos.includes(q);
    });
  }, [historialCompras, filtroPeriodoBoletas, busquedaBoletas]);

  const handleCerrarSesionAdmin = () => {
    limpiarToken();
    localStorage.removeItem('adminAutenticadoGamerZone');
    setEsAdminAutenticado(false);
    if (alCerrarSesion) alCerrarSesion();
  };

  if (!esAdminAutenticado) {
    return (
      <AdminLogin
        alAutenticar={(datosSesion, token) => {
          setEsAdminAutenticado(true);
          cargarDatos();
          if (alAutenticar) alAutenticar(datosSesion, token);
        }}
        volverATienda={navegarA}
      />
    );
  }

  // CRUD PRODUCTOS
  const handleAbrirModalCrearProducto = () => {
    setProductoEditar(null);
    const siguienteCodigo = `GZ-${String(productos.length + 1).padStart(4, '0')}`;
    setFormDataProducto({
      codigo: siguienteCodigo,
      titulo: '',
      nombre: '',
      categoria: NOMBRES_CATEGORIAS[0],
      plataforma: 'PC / PS5 / Xbox',
      precio: '',
      stock: 10,
      imagen: '',
      descripcion: ''
    });
    setModalProductoOpen(true);
  };

  const handleAbrirModalEditarProducto = (prod) => {
    setProductoEditar(prod);
    const precioNumerico = parsePrecioLimpio(prod.precio);
    setFormDataProducto({
      codigo: obtenerCodigoProducto(prod),
      titulo: prod.titulo || prod.nombre || '',
      nombre: prod.nombre || prod.titulo || '',
      categoria: NOMBRES_CATEGORIAS.includes(prod.categoria) ? prod.categoria : NOMBRES_CATEGORIAS[0],
      plataforma: prod.plataforma || 'Multiplataforma',
      precio: precioNumerico > 0 ? precioNumerico.toString() : '',
      stock: prod.stock !== undefined ? prod.stock : 0,
      imagen: prod.imagen || '',
      descripcion: prod.descripcion || ''
    });
    setModalProductoOpen(true);
  };

  const handleEliminarProducto = (prod) => {
    setModalMensaje({
      open: true,
      tipo: 'confirm',
      titulo: 'Eliminar Juego',
      mensaje: `¿Estás seguro de eliminar "${prod.titulo || prod.nombre}" del catálogo?`,
      onConfirmar: async () => {
        if (obtenerToken()) {
          try {
            await apiProductos.eliminar(prod.id);
          } catch (err) {
            if (!err?.esErrorRed) {
              setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
              return;
            }
          }
        }
        const nuevosProductos = productos.filter((p) => p.id !== prod.id);
        setProductos(nuevosProductos);
        localStorage.setItem('productosGamerZone', JSON.stringify(nuevosProductos));
      }
    });
  };

  const handleGuardarProducto = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const precioNumerico = parsePrecioLimpio(formDataProducto.precio);
    const stockNumerico = parsePrecioLimpio(formDataProducto.stock);
    const nombreProducto = formDataProducto.titulo || formDataProducto.nombre || 'Nuevo Juego';
    const categoriaSeleccionada = NOMBRES_CATEGORIAS.includes(formDataProducto.categoria)
      ? formDataProducto.categoria
      : NOMBRES_CATEGORIAS[0];
    const plataformaSeleccionada = formDataProducto.plataforma || 'Multiplataforma';

    const payloadApi = {
      codigo: formDataProducto.codigo,
      titulo: nombreProducto,
      categoria: categoriaSeleccionada,
      plataforma: plataformaSeleccionada,
      precio: precioNumerico,
      stock: stockNumerico,
      imagen: formDataProducto.imagen,
      descripcion: formDataProducto.descripcion
    };

    if (obtenerToken()) {
      try {
        const guardado = productoEditar
          ? await apiProductos.actualizar(productoEditar.id, payloadApi)
          : await apiProductos.crear(payloadApi);
        const nuevosProductos = productoEditar
          ? productos.map((p) => (p.id === productoEditar.id ? guardado : p))
          : [...productos, guardado];
        setProductos(nuevosProductos);
        localStorage.setItem('productosGamerZone', JSON.stringify(nuevosProductos));
        setModalProductoOpen(false);
        return;
      } catch (err) {
        if (!err?.esErrorRed) {
          setModalMensaje({ open: true, tipo: 'error', titulo: 'Error al guardar juego', mensaje: err.message });
          return;
        }
      }
    }

    let nuevosProductos;
    if (productoEditar) {
      nuevosProductos = productos.map((p) =>
        p.id === productoEditar.id
          ? {
              ...p,
              ...formDataProducto,
              titulo: nombreProducto,
              nombre: nombreProducto,
              categoria: categoriaSeleccionada,
              plataforma: plataformaSeleccionada,
              precio: precioNumerico,
              stock: stockNumerico
            }
          : p
      );
    } else {
      const nuevoProducto = {
        id: Date.now(),
        ...formDataProducto,
        codigo: formDataProducto.codigo || `GZ-${String(productos.length + 1).padStart(4, '0')}`,
        titulo: nombreProducto,
        nombre: nombreProducto,
        categoria: categoriaSeleccionada,
        plataforma: plataformaSeleccionada,
        precio: precioNumerico,
        stock: stockNumerico
      };
      nuevosProductos = [...productos, nuevoProducto];
    }

    setProductos(nuevosProductos);
    localStorage.setItem('productosGamerZone', JSON.stringify(nuevosProductos));
    setModalProductoOpen(false);
  };

  // CRUD USUARIOS Y ROLES
  const handleAbrirModalCrearUsuario = () => {
    setUsuarioEditar(null);
    setFormDataUsuario({
      rut: '',
      nombre: '',
      email: '',
      direccion: '',
      region: 'Región Metropolitana de Santiago',
      provincia: 'Santiago',
      comuna: 'Providencia',
      password: '',
      confirmarPassword: '',
      bloqueado: false,
      rol: subTabUsuarios === 'admins' ? 'admin' : 'usuario'
    });
    setModalUsuarioOpen(true);
  };

  const handleAbrirModalEditarUsuario = (usr) => {
    setUsuarioEditar(usr);
    setFormDataUsuario({
      rut: usr.rut || '',
      nombre: usr.nombre || '',
      email: usr.email || '',
      direccion: usr.direccion || '',
      region: usr.region || 'Región Metropolitana de Santiago',
      provincia: usr.provincia || 'Santiago',
      comuna: usr.comuna || 'Providencia',
      password: '',
      confirmarPassword: '',
      bloqueado: usr.bloqueado || false,
      rol: esUsuarioAdmin(usr) ? 'admin' : 'usuario',
      esAdminPrincipal: usr.esAdminPrincipal
    });
    setModalUsuarioOpen(true);
  };

  const handleGuardarUsuario = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const emailLimpio = String(formDataUsuario.email || '').toLowerCase().trim();
    const passwordNueva = String(formDataUsuario.password || '').trim();
    const esRolAdmin = formDataUsuario.rol === 'admin';

    if (obtenerToken()) {
      try {
        const payloadApi = {
          rut: formDataUsuario.rut,
          nombre: formDataUsuario.nombre,
          email: emailLimpio,
          direccion: formDataUsuario.direccion,
          region: formDataUsuario.region,
          provincia: formDataUsuario.provincia,
          comuna: formDataUsuario.comuna,
          bloqueado: Boolean(formDataUsuario.bloqueado),
          rol: esRolAdmin ? 'admin' : 'usuario',
          password: passwordNueva || null
        };
        const guardado = usuarioEditar
          ? await apiUsuarios.actualizar(usuarioEditar.id, payloadApi)
          : await apiUsuarios.crear(payloadApi);
        const listaActualizada = usuarioEditar
          ? usuarios.map((u) => (u.id === usuarioEditar.id ? guardado : u))
          : [...usuarios, guardado];
        setUsuarios(listaActualizada);
        if (usuarioSesionObj && String(usuarioSesionObj.email || '').toLowerCase() === emailLimpio) {
          localStorage.setItem('usuarioGamerZone', JSON.stringify(guardado));
        }
        setModalUsuarioOpen(false);
        return;
      } catch (err) {
        if (!err?.esErrorRed) {
          setModalMensaje({ open: true, tipo: 'error', titulo: 'Error al guardar usuario', mensaje: err.message });
          return;
        }
      }
    }

    let nuevosUsuarios;
    if (usuarioEditar) {
      const targetId = usuarioEditar.id;
      const targetEmail = String(usuarioEditar.email || '').toLowerCase().trim();

      nuevosUsuarios = usuarios.map((u) => {
        const esMismo = (targetId && u.id === targetId) || (targetEmail && String(u.email || '').toLowerCase().trim() === targetEmail);
        if (!esMismo) return u;

        const passwordFinal = passwordNueva || u.password || u.clave || '';
        const rolFinal = esAdminPrincipalProtegido(u) ? 'admin' : esRolAdmin ? 'admin' : 'usuario';
        return {
          ...u,
          ...formDataUsuario,
          email: emailLimpio,
          password: passwordFinal,
          clave: passwordFinal,
          rol: rolFinal,
          esAdmin: rolFinal === 'admin'
        };
      });
    } else {
      const yaExiste = usuarios.some((u) => String(u.email || '').toLowerCase().trim() === emailLimpio);
      if (yaExiste) {
        setModalMensaje({
          open: true,
          tipo: 'error',
          titulo: 'Correo Duplicado',
          mensaje: `Ya existe una cuenta registrada con el correo ${emailLimpio}.`
        });
        return;
      }

      const nuevoUsuario = {
        id: Date.now(),
        ...formDataUsuario,
        email: emailLimpio,
        password: passwordNueva,
        clave: passwordNueva,
        rol: esRolAdmin ? 'admin' : 'usuario',
        esAdmin: esRolAdmin
      };
      nuevosUsuarios = [...usuarios, nuevoUsuario];
    }

    guardarUsuariosSincronizados(nuevosUsuarios);
    const sincronizados = obtenerUsuariosSincronizados();
    setUsuarios(sincronizados);

    // Actualizar sesión activa si editamos nuestra propia cuenta
    if (usuarioSesionObj && String(usuarioSesionObj.email || '').toLowerCase() === emailLimpio) {
      const actualizadoSesion = sincronizados.find((u) => u.email.toLowerCase() === emailLimpio);
      if (actualizadoSesion) {
        localStorage.setItem('usuarioGamerZone', JSON.stringify(actualizadoSesion));
      }
    }

    setModalUsuarioOpen(false);
  };

  const handlePromoverARol = (usr, nuevoRol) => {
    const accionTexto = nuevoRol === 'admin' ? 'promover a Administrador' : 'cambiar a Cliente';
    setModalMensaje({
      open: true,
      tipo: 'confirm',
      titulo: nuevoRol === 'admin' ? 'Promover a Administrador' : 'Cambiar Rol de Usuario',
      mensaje: `¿Confirmas ${accionTexto} a "${usr.nombre}" (${usr.email})? Podrá iniciar sesión con sus mismas credenciales.`,
      onConfirmar: async () => {
        if (obtenerToken()) {
          try {
            const actualizado = await apiUsuarios.cambiarRol(usr.id, nuevoRol);
            setUsuarios((prev) => prev.map((u) => (u.id === usr.id ? actualizado : u)));
            return;
          } catch (err) {
            if (!err?.esErrorRed) {
              setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
              return;
            }
          }
        }
        const nuevos = usuarios.map((u) => {
          if (u.id === usr.id || String(u.email).toLowerCase() === String(usr.email).toLowerCase()) {
            return {
              ...u,
              rol: nuevoRol,
              esAdmin: nuevoRol === 'admin'
            };
          }
          return u;
        });
        guardarUsuariosSincronizados(nuevos);
        const sincronizados = obtenerUsuariosSincronizados();
        setUsuarios(sincronizados);
      }
    });
  };

  const handleEliminarUsuario = (usr) => {
    const sesEmail = String(usuarioSesionObj?.email || '').toLowerCase().trim();
    const targetEmail = String(usr?.email || '').toLowerCase().trim();

    if (esAdminPrincipalProtegido(usr) || (sesEmail && targetEmail === sesEmail)) {
      setModalMensaje({
        open: true,
        tipo: 'error',
        titulo: 'Acción Protegida',
        mensaje: 'No puedes eliminar al Administrador Principal ni la cuenta de administrador con sesión activa.'
      });
      return;
    }

    setModalMensaje({
      open: true,
      tipo: 'confirm',
      titulo: 'Eliminar Usuario',
      mensaje: `¿Estás seguro de eliminar la cuenta de "${usr.nombre}" (${usr.email})?`,
      onConfirmar: async () => {
        if (obtenerToken()) {
          try {
            await apiUsuarios.eliminar(usr.id);
            setUsuarios((prev) => prev.filter((u) => u.id !== usr.id));
            return;
          } catch (err) {
            if (!err?.esErrorRed) {
              setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
              return;
            }
          }
        }
        const nuevosUsuarios = usuarios.filter((u) => u.id !== usr.id && String(u.email).toLowerCase() !== targetEmail);
        guardarUsuariosSincronizados(nuevosUsuarios);
        setUsuarios(obtenerUsuariosSincronizados());
      }
    });
  };

  const handleToggleBloquearUsuario = async (idOEmail) => {
    const targetUsr = usuarios.find((u) => u.id === idOEmail || u.email === idOEmail);
    if (obtenerToken() && targetUsr?.id) {
      try {
        const actualizado = await apiUsuarios.cambiarBloqueo(targetUsr.id, !targetUsr.bloqueado);
        setUsuarios((prev) => prev.map((u) => (u.id === targetUsr.id ? actualizado : u)));
        return;
      } catch (err) {
        if (!err?.esErrorRed) {
          setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
          return;
        }
      }
    }
    const nuevosUsuarios = usuarios.map((u) =>
      u.id === idOEmail || u.email === idOEmail ? { ...u, bloqueado: !u.bloqueado } : u
    );
    guardarUsuariosSincronizados(nuevosUsuarios);
    setUsuarios(obtenerUsuariosSincronizados());
  };

  // MANEJO DE BOLETAS (VER, DEVOLVER, ELIMINAR)
  const sincronizarBoletasClienteModal = (nuevaListaHistorial) => {
    if (!modalBoletasCliente.cliente) return;
    const cEmail = String(modalBoletasCliente.cliente.email || '').toLowerCase().trim();
    const cNombre = String(modalBoletasCliente.cliente.nombre || '').toLowerCase().trim();
    const filtradas = nuevaListaHistorial.filter((orden) => {
      const eBoleta = String(orden.email || orden.datosEntrega?.email || '').toLowerCase().trim();
      const nBoleta = String(orden.usuario || orden.cliente || orden.nombreCliente || orden.datosEntrega?.nombre || '').toLowerCase().trim();
      return eBoleta === cEmail || (cNombre && nBoleta === cNombre);
    });
    setModalBoletasCliente((prev) => ({ ...prev, boletas: filtradas }));
  };

  const handleDevolverBoleta = (boletaObjetivo) => {
    const idTarget = obtenerIdBoleta(boletaObjetivo);
    if (!esBoletaActiva(boletaObjetivo)) return;

    setModalMensaje({
      open: true,
      tipo: 'confirm',
      titulo: 'Registrar Devolución de Boleta',
      mensaje: `¿Confirmas la devolución de la Boleta #${idTarget}? Se restituirá el stock de los juegos y se descontará del total de ingresos.`,
      onConfirmar: async () => {
        if (obtenerToken() && boletaObjetivo.id) {
          try {
            const devueltaApi = await apiBoletas.devolver(boletaObjetivo.id);
            const nuevoHistorialApi = historialCompras.map((b) =>
              b.id === boletaObjetivo.id ? devueltaApi : b
            );
            setHistorialCompras(nuevoHistorialApi);
            const prodsActualizados = await apiProductos.listar();
            if (Array.isArray(prodsActualizados)) {
              setProductos(prodsActualizados);
              localStorage.setItem('productosGamerZone', JSON.stringify(prodsActualizados));
            }
            sincronizarBoletasClienteModal(nuevoHistorialApi);
            if (ordenSeleccionada && ordenSeleccionada.id === boletaObjetivo.id) {
              setOrdenSeleccionada(devueltaApi);
            }
            return;
          } catch (err) {
            if (!err?.esErrorRed) {
              setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
              return;
            }
          }
        }

        const ahora = new Date();
        const fechaDev = `${ahora.toLocaleDateString('es-CL')} ${ahora.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}`;

        // 1. Marcar boleta como Devuelta
        const nuevoHistorial = historialCompras.map((b, idx) => {
          if (obtenerIdBoleta(b, idx) === idTarget) {
            return {
              ...b,
              estado: 'Devuelta',
              fechaDevolucion: fechaDev,
              fechaDevolucionISO: ahora.toISOString()
            };
          }
          return b;
        });

        localStorage.setItem('historialComprasGamerZone', JSON.stringify(nuevoHistorial));
        setHistorialCompras(nuevoHistorial);

        // 2. Restituir stock de los juegos devueltos
        const itemsDevueltos = boletaObjetivo.productos || boletaObjetivo.items || boletaObjetivo.carrito || [];
        const productosActualizados = productos.map((prod) => {
          const item = itemsDevueltos.find(
            (i) =>
              i.id === prod.id ||
              (i.codigo && prod.codigo && i.codigo === prod.codigo) ||
              String(i.titulo || i.nombre || '').toLowerCase() === String(prod.titulo || '').toLowerCase()
          );
          if (item) {
            const cant = Number(item.cantidad) || 1;
            return { ...prod, stock: (Number(prod.stock) || 0) + cant };
          }
          return prod;
        });
        localStorage.setItem('productosGamerZone', JSON.stringify(productosActualizados));
        setProductos(productosActualizados);

        // 3. Sincronizar modales abiertos
        sincronizarBoletasClienteModal(nuevoHistorial);
        if (ordenSeleccionada && obtenerIdBoleta(ordenSeleccionada) === idTarget) {
          setOrdenSeleccionada((prev) => ({ ...prev, estado: 'Devuelta', fechaDevolucion: fechaDev }));
        }
      }
    });
  };

  const handleEliminarBoleta = (boletaObjetivo) => {
    const idTarget = obtenerIdBoleta(boletaObjetivo);
    setModalMensaje({
      open: true,
      tipo: 'confirm',
      titulo: 'Eliminar Boleta',
      mensaje: `¿Estás seguro de eliminar permanentemente la Boleta #${idTarget}? Esta acción actualizará las métricas de ingresos de inmediato.`,
      onConfirmar: async () => {
        if (obtenerToken() && boletaObjetivo.id) {
          try {
            await apiBoletas.eliminar(boletaObjetivo.id);
            const nuevoHistorialApi = historialCompras.filter((b) => b.id !== boletaObjetivo.id);
            setHistorialCompras(nuevoHistorialApi);
            sincronizarBoletasClienteModal(nuevoHistorialApi);
            if (ordenSeleccionada && ordenSeleccionada.id === boletaObjetivo.id) {
              setOrdenSeleccionada(null);
            }
            return;
          } catch (err) {
            if (!err?.esErrorRed) {
              setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
              return;
            }
          }
        }
        const nuevoHistorial = historialCompras.filter((b, idx) => obtenerIdBoleta(b, idx) !== idTarget);
        localStorage.setItem('historialComprasGamerZone', JSON.stringify(nuevoHistorial));
        setHistorialCompras(nuevoHistorial);
        sincronizarBoletasClienteModal(nuevoHistorial);
        if (ordenSeleccionada && obtenerIdBoleta(ordenSeleccionada) === idTarget) {
          setOrdenSeleccionada(null);
        }
      }
    });
  };

  const handleVerDetalleDesdeHistorial = (boleta) => {
    setModalBoletasCliente((prev) => ({ ...prev, open: false }));
    const emailBoleta = String(boleta.email || boleta.datosEntrega?.email || '').toLowerCase().trim();
    const usuarioEncontrado = usuarios.find((u) => u.email && String(u.email).toLowerCase().trim() === emailBoleta);

    setOrdenSeleccionada({
      ...boleta,
      rut: boleta.rut || boleta.datosEntrega?.rut || usuarioEncontrado?.rut || modalBoletasCliente.cliente?.rut || 'Sin R.U.T.'
    });
  };

  const handleVerBoletaTabla = (orden) => {
    if (!orden) return;
    const emailOrden = String(orden.email || orden.datosEntrega?.email || '').toLowerCase().trim();
    const nombreOrden = String(orden.usuario || orden.cliente || orden.nombreCliente || orden.datosEntrega?.nombre || '').toLowerCase().trim();

    const usuarioEncontrado = usuarios.find(
      (u) =>
        (u.email && String(u.email).toLowerCase().trim() === emailOrden) ||
        (u.nombre && String(u.nombre).toLowerCase().trim() === nombreOrden)
    );

    setOrdenSeleccionada({
      ...orden,
      rut: orden.rut || orden.datosEntrega?.rut || usuarioEncontrado?.rut || 'Sin R.U.T.',
      cliente: usuarioEncontrado ? usuarioEncontrado.nombre : orden.usuario || orden.cliente || 'Cliente Registrado'
    });
  };

  const handleCerrarDetalleBoleta = () => {
    setOrdenSeleccionada(null);
    if (modalBoletasCliente.cliente) {
      setModalBoletasCliente((prev) => ({ ...prev, open: true }));
    }
  };

  const handleCerrarTodoBoletas = () => {
    setOrdenSeleccionada(null);
    setModalBoletasCliente({ open: false, cliente: null, boletas: [] });
  };

  const handleCerrarHistorialCliente = () => {
    setModalBoletasCliente({ open: false, cliente: null, boletas: [] });
  };

  const handleVerBoletasCliente = (usr) => {
    if (!usr) return;
    const cEmail = String(usr.email || '').toLowerCase().trim();
    const cNombre = String(usr.nombre || '').toLowerCase().trim();

    const boletasEncontradas = (historialCompras || [])
      .filter((orden) => {
        const eBoleta = String(orden.email || orden.datosEntrega?.email || '').toLowerCase().trim();
        const nBoleta = String(orden.usuario || orden.cliente || orden.nombreCliente || orden.datosEntrega?.nombre || '').toLowerCase().trim();
        return eBoleta === cEmail || (cNombre && nBoleta === cNombre);
      })
      .map((boleta) => ({
        ...boleta,
        rut: boleta.rut || boleta.datosEntrega?.rut || usr.rut || 'Sin R.U.T.'
      }));

    setModalBoletasCliente({ open: true, cliente: usr, boletas: boletasEncontradas });
  };

  // CÁLCULOS REALES
  const productosCriticos = productos.filter((p) => parsePrecioLimpio(p.stock) <= 5);
  const productosPorAgotar = productos.filter((p) => parsePrecioLimpio(p.stock) > 5 && parsePrecioLimpio(p.stock) <= 15);
  const productosOptimos = productos.filter((p) => parsePrecioLimpio(p.stock) > 15);

  const boletasActivas = historialCompras.filter((b) => esBoletaActiva(b));
  const totalVentas = boletasActivas.reduce(
    (sum, ord) => sum + parsePrecioLimpio(ord?.total || ord?.montoTotal || ord?.totalPagar),
    0
  );
  const valorInventario = productos.reduce(
    (sum, p) => sum + parsePrecioLimpio(p.precio) * parsePrecioLimpio(p.stock),
    0
  );
  const ticketPromedio = boletasActivas.length > 0 ? Math.round(totalVentas / boletasActivas.length) : 0;

  const listaClientes = usuarios.filter((u) => !esUsuarioAdmin(u));
  const listaAdmins = usuarios.filter((u) => esUsuarioAdmin(u));

  const productosMonitoreados = productos.filter((p) => {
    const st = obtenerEstadoStock(p.stock);
    if (filtroEstadoStock === 'critico') return st.clave === 'critico';
    if (filtroEstadoStock === 'porAgotar') return st.clave === 'porAgotar';
    if (filtroEstadoStock === 'optimo') return st.clave === 'optimo';
    return true;
  });

  const categoriasResumen = productos.reduce((acc, p) => {
    const cat = p.categoria || 'Sin categoría';
    if (!acc[cat]) {
      acc[cat] = { cantidad: 0, stockTotal: 0, valorTotal: 0 };
    }
    acc[cat].cantidad += 1;
    acc[cat].stockTotal += parsePrecioLimpio(p.stock);
    acc[cat].valorTotal += parsePrecioLimpio(p.precio) * parsePrecioLimpio(p.stock);
    return acc;
  }, {});

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icono: '📊' },
    { id: 'productos', label: 'Juegos / Productos', icono: '📦' },
    { id: 'critico', label: 'Control de Stock', icono: '🚨', badge: productosCriticos.length },
    { id: 'usuarios', label: 'Usuarios', icono: '👥' },
    { id: 'boletas', label: 'Boletas y Ventas', icono: '📄' },
    { id: 'reportes', label: 'Reportes', icono: '📈' }
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%', backgroundColor: '#0a0f1d', color: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <AdminSidebar
        menuItems={menuItems}
        tabActiva={tabActiva}
        setTabActiva={handleCambiarTab}
        navegarA={navegarA}
        usuarioActual={usuarioActual || usuarioSesionObj?.email || 'Admin Principal'}
        alCerrarSesion={handleCerrarSesionAdmin}
      />

      <main className="gz-admin-main" style={{ flex: 1, minWidth: 0, padding: '28px 34px', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '26px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ color: '#0070f3', fontSize: '0.82rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              PANEL DE CONTROL GAMERZONE
            </div>
            <h1 style={{ margin: '4px 0 0 0', fontSize: '2rem', fontWeight: '900', color: '#ffffff' }}>
              {menuItems.find((m) => m.id === tabActiva)?.label}
            </h1>
          </div>
        </div>

        {/* 1. DASHBOARD */}
        {tabActiva === 'dashboard' && (
          <DashboardView
            totalVentas={totalVentas}
            ticketPromedio={ticketPromedio}
            productos={productos}
            productosCriticos={productosCriticos}
            productosPorAgotar={productosPorAgotar}
            productosOptimos={productosOptimos}
            listaClientes={listaClientes}
            listaAdmins={listaAdmins}
            historialCompras={historialCompras}
            formatearMonedaCLP={formatearMonedaCLP}
            parsePrecioLimpio={parsePrecioLimpio}
            setTabActiva={setTabActiva}
            onVerBoleta={handleVerBoletaTabla}
          />
        )}

        {/* 2. PRODUCTOS */}
        {tabActiva === 'productos' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                Total de juegos registrados: <strong style={{ color: '#ffffff' }}>{productos.length}</strong>
              </span>
              <button
                type="button"
                onClick={handleAbrirModalCrearProducto}
                style={{ backgroundColor: '#0070f3', color: '#ffffff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem' }}
              >
                + Agregar Nuevo Juego
              </button>
            </div>

            <div style={{ ...contenedorTablaGamer, overflowX: 'auto' }}>
              {productos.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>No hay juegos registrados en el catálogo.</div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem', color: '#f8fafc', minWidth: '820px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#0f172a', borderBottom: '1px solid #334155', color: '#94a3b8', fontWeight: '700' }}>
                      <th style={{ padding: '16px 20px' }}>Código</th>
                      <th style={{ padding: '16px 20px' }}>Juego</th>
                      <th style={{ padding: '16px 20px' }}>Categoría</th>
                      <th style={{ padding: '16px 20px' }}>Plataforma</th>
                      <th style={{ padding: '16px 20px' }}>Precio</th>
                      <th style={{ padding: '16px 20px', textAlign: 'center' }}>Stock</th>
                      <th style={{ padding: '16px 20px', textAlign: 'right' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productos.map((prod, idx) => (
                      <tr key={prod.id} style={{ borderBottom: '1px solid #334155' }}>
                        <td style={{ padding: '14px 20px', fontWeight: '800', color: '#0070f3', whiteSpace: 'nowrap' }}>
                          {obtenerCodigoProducto(prod, idx)}
                        </td>
                        <td style={{ padding: '14px 20px', fontWeight: '600', color: '#ffffff' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <img
                              src={prod.imagen || FALLBACK_GAME_IMAGE}
                              alt={prod.titulo || prod.nombre}
                              onError={handleImageError}
                              style={{ width: '48px', height: '32px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                            />
                            <span>{prod.titulo || prod.nombre}</span>
                          </div>
                        </td>
                        <td style={{ padding: '14px 20px', color: '#38bdf8', fontWeight: '600' }}>{prod.categoria}</td>
                        <td style={{ padding: '14px 20px', color: '#94a3b8' }}>{prod.plataforma || 'Multiplataforma'}</td>
                        <td style={{ padding: '14px 20px', fontWeight: '700', color: '#34d399', whiteSpace: 'nowrap' }}>{formatearMonedaCLP(prod.precio)}</td>
                        <td style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '800', color: parsePrecioLimpio(prod.stock) <= 5 ? '#ef4444' : '#ffffff', whiteSpace: 'nowrap' }}>
                          {parsePrecioLimpio(prod.stock)} u.
                        </td>
                        <td style={{ padding: '14px 20px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <button type="button" onClick={() => handleAbrirModalEditarProducto(prod)} style={{ border: 'none', background: 'none', color: '#38bdf8', cursor: 'pointer', fontWeight: '700', marginRight: '14px' }}>
                            Editar
                          </button>
                          <button type="button" onClick={() => handleEliminarProducto(prod)} style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: '700' }}>
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* 3. CONTROL DE STOCK */}
        {tabActiva === 'critico' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              <div onClick={() => setFiltroEstadoStock('critico')} style={{ backgroundColor: '#1e293b', border: `2px solid ${filtroEstadoStock === 'critico' ? '#ef4444' : '#334155'}`, borderRadius: '12px', padding: '16px 20px', cursor: 'pointer' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#fca5a5' }}>🔴 CRÍTICO / AGOTADO (≤ 5 u.)</div>
                <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#ef4444', marginTop: '4px' }}>{productosCriticos.length} <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>juegos</span></div>
              </div>

              <div onClick={() => setFiltroEstadoStock('porAgotar')} style={{ backgroundColor: '#1e293b', border: `2px solid ${filtroEstadoStock === 'porAgotar' ? '#f59e0b' : '#334155'}`, borderRadius: '12px', padding: '16px 20px', cursor: 'pointer' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#fde047' }}>🟡 POR AGOTAR (6 a 15 u.)</div>
                <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#f59e0b', marginTop: '4px' }}>{productosPorAgotar.length} <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>juegos</span></div>
              </div>

              <div onClick={() => setFiltroEstadoStock('optimo')} style={{ backgroundColor: '#1e293b', border: `2px solid ${filtroEstadoStock === 'optimo' ? '#10b981' : '#334155'}`, borderRadius: '12px', padding: '16px 20px', cursor: 'pointer' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#86efac' }}>🟢 STOCK ÓPTIMO (&gt; 15 u.)</div>
                <div style={{ fontSize: '1.8rem', fontWeight: '900', color: '#10b981', marginTop: '4px' }}>{productosOptimos.length} <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>juegos</span></div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#94a3b8' }}>Filtrar Vista:</span>
              <button type="button" onClick={() => setFiltroEstadoStock('todos')} style={{ padding: '6px 14px', borderRadius: '20px', border: '1px solid #334155', backgroundColor: filtroEstadoStock === 'todos' ? '#0070f3' : '#0f172a', color: '#ffffff', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}>Todos ({productos.length})</button>
              <button type="button" onClick={() => setFiltroEstadoStock('critico')} style={{ padding: '6px 14px', borderRadius: '20px', border: '1px solid #ef4444', backgroundColor: filtroEstadoStock === 'critico' ? 'rgba(239, 68, 68, 0.3)' : '#0f172a', color: '#fca5a5', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}>🔴 Crítico ({productosCriticos.length})</button>
              <button type="button" onClick={() => setFiltroEstadoStock('porAgotar')} style={{ padding: '6px 14px', borderRadius: '20px', border: '1px solid #f59e0b', backgroundColor: filtroEstadoStock === 'porAgotar' ? 'rgba(245, 158, 11, 0.3)' : '#0f172a', color: '#fde047', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}>🟡 Por Agotar ({productosPorAgotar.length})</button>
              <button type="button" onClick={() => setFiltroEstadoStock('optimo')} style={{ padding: '6px 14px', borderRadius: '20px', border: '1px solid #10b981', backgroundColor: filtroEstadoStock === 'optimo' ? 'rgba(16, 185, 129, 0.3)' : '#0f172a', color: '#86efac', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}>🟢 Óptimo ({productosOptimos.length})</button>
            </div>

            <div style={{ ...contenedorTablaGamer, overflowX: 'auto' }}>
              {productosMonitoreados.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>No hay productos registrados en este filtro.</div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem', color: '#f8fafc', minWidth: '780px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#0f172a', borderBottom: '1px solid #334155', color: '#94a3b8', fontWeight: '700' }}>
                      <th style={{ padding: '16px 20px' }}>Código</th>
                      <th style={{ padding: '16px 20px' }}>Juego</th>
                      <th style={{ padding: '16px 20px' }}>Categoría</th>
                      <th style={{ padding: '16px 20px' }}>Precio</th>
                      <th style={{ padding: '16px 20px', textAlign: 'center' }}>Stock Actual</th>
                      <th style={{ padding: '16px 20px', textAlign: 'center' }}>Estado</th>
                      <th style={{ padding: '16px 20px', textAlign: 'right' }}>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productosMonitoreados.map((prod, idx) => {
                      const est = obtenerEstadoStock(prod.stock);
                      return (
                        <tr key={prod.id} style={{ borderBottom: '1px solid #334155' }}>
                          <td style={{ padding: '14px 20px', fontWeight: '800', color: '#0070f3', whiteSpace: 'nowrap' }}>{obtenerCodigoProducto(prod, idx)}</td>
                          <td style={{ padding: '14px 20px', fontWeight: '600', color: '#ffffff' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <img
                                src={prod.imagen || FALLBACK_GAME_IMAGE}
                                alt={prod.titulo || prod.nombre}
                                onError={handleImageError}
                                style={{ width: '44px', height: '30px', borderRadius: '6px', objectFit: 'cover' }}
                              />
                              <span>{prod.titulo || prod.nombre}</span>
                            </div>
                          </td>
                          <td style={{ padding: '14px 20px', color: '#94a3b8' }}>{prod.categoria}</td>
                          <td style={{ padding: '14px 20px', fontWeight: '700', color: '#ffffff', whiteSpace: 'nowrap' }}>{formatearMonedaCLP(prod.precio)}</td>
                          <td style={{ padding: '14px 20px', textAlign: 'center', fontWeight: '800', color: est.colorTexto, fontSize: '1.05rem', whiteSpace: 'nowrap' }}>
                            {parsePrecioLimpio(prod.stock)} u.
                          </td>
                          <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                            <span style={{ padding: '5px 12px', borderRadius: '20px', fontSize: '0.74rem', fontWeight: '800', backgroundColor: est.colorBg, color: est.colorTexto, border: `1px solid ${est.colorBorde}`, whiteSpace: 'nowrap', display: 'inline-block' }}>
                              {est.etiqueta}
                            </span>
                          </td>
                          <td style={{ padding: '14px 20px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <button type="button" onClick={() => handleAbrirModalEditarProducto(prod)} style={{ border: 'none', background: 'none', color: '#38bdf8', cursor: 'pointer', fontWeight: '700' }}>
                              Editar Stock
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* 4. USUARIOS */}
        {tabActiva === 'usuarios' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
              <button
                type="button"
                onClick={handleAbrirModalCrearUsuario}
                style={{ backgroundColor: '#0070f3', color: '#ffffff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem' }}
              >
                + Agregar Nuevo {subTabUsuarios === 'admins' ? 'Administrador' : 'Cliente'}
              </button>
            </div>

            <TablaUsuarios
              subTabUsuarios={subTabUsuarios}
              setSubTabUsuarios={setSubTabUsuarios}
              listaClientes={listaClientes}
              listaAdmins={listaAdmins}
              usuarioSesionActual={usuarioSesionObj}
              onVerBoletas={handleVerBoletasCliente}
              onToggleBloquear={handleToggleBloquearUsuario}
              onPromoverARol={handlePromoverARol}
              onEditar={handleAbrirModalEditarUsuario}
              onEliminar={handleEliminarUsuario}
              contenedorEstilo={contenedorTablaGamer}
            />
          </div>
        )}

        {/* 5. BOLETAS Y VENTAS (CON FILTROS DÍA/MES/AÑO, BÚSQUEDA, DEVOLUCIÓN, ELIMINACIÓN Y PDF) */}
        {tabActiva === 'boletas' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', backgroundColor: '#1e293b', padding: '16px 20px', borderRadius: '12px', border: '1px solid #334155' }}>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#94a3b8' }}>Período:</span>
                {[
                  { id: 'todos', label: 'Todas' },
                  { id: 'dia', label: 'Día (Hoy)' },
                  { id: 'mes', label: 'Mes' },
                  { id: 'anio', label: 'Año' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFiltroPeriodoBoletas(f.id)}
                    style={{
                      padding: '7px 14px',
                      borderRadius: '8px',
                      border: '1px solid #334155',
                      backgroundColor: filtroPeriodoBoletas === f.id ? '#0070f3' : '#0f172a',
                      color: '#ffffff',
                      fontSize: '0.82rem',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={busquedaBoletas}
                onChange={(e) => setBusquedaBoletas(e.target.value)}
                placeholder="Buscar N° boleta, cliente, correo o juego..."
                style={{
                  flex: '1 1 260px',
                  maxWidth: '380px',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  border: '1px solid #334155',
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  fontSize: '0.88rem',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ ...contenedorTablaGamer, overflowX: 'auto' }}>
              {boletasFiltradasAdmin.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                  No se encontraron boletas con los criterios seleccionados.
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem', color: '#f8fafc', minWidth: '880px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#0f172a', borderBottom: '1px solid #334155', color: '#94a3b8', fontWeight: '700' }}>
                      <th style={{ padding: '15px 18px' }}>N° Boleta</th>
                      <th style={{ padding: '15px 18px' }}>Fecha y Hora</th>
                      <th style={{ padding: '15px 18px' }}>Cliente / Correo</th>
                      <th style={{ padding: '15px 18px' }}>Estado</th>
                      <th style={{ padding: '15px 18px' }}>Total</th>
                      <th style={{ padding: '15px 18px', textAlign: 'right' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boletasFiltradasAdmin.map((orden, idx) => {
                      const numBoleta = obtenerIdBoleta(orden, idx);
                      const fechaBoleta = `${orden.fecha || orden.fechaCompra || 'Reciente'} ${orden.hora || ''}`.trim();
                      const clienteNombre = orden.usuario || orden.cliente || orden.nombreCliente || orden.datosEntrega?.nombre || 'Cliente';
                      const emailOrden = orden.email || orden.datosEntrega?.email || '';
                      const totalMonto = parsePrecioLimpio(orden.total || orden.montoTotal || orden.totalPagar);
                      const activa = esBoletaActiva(orden);

                      return (
                        <tr key={numBoleta + '-' + idx} style={{ borderBottom: '1px solid #334155' }}>
                          <td style={{ padding: '14px 18px', fontWeight: '800', color: '#0070f3', whiteSpace: 'nowrap' }}>#{numBoleta}</td>
                          <td style={{ padding: '14px 18px', color: '#94a3b8', whiteSpace: 'nowrap' }}>{fechaBoleta}</td>
                          <td style={{ padding: '14px 18px' }}>
                            <div style={{ fontWeight: '700', color: '#ffffff' }}>{clienteNombre}</div>
                            {emailOrden && <div style={{ fontSize: '0.76rem', color: '#38bdf8' }}>{emailOrden}</div>}
                          </td>
                          <td style={{ padding: '14px 18px' }}>
                            <span
                              style={{
                                fontSize: '0.74rem',
                                fontWeight: '800',
                                padding: '3px 10px',
                                borderRadius: '999px',
                                backgroundColor: activa ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                color: activa ? '#34d399' : '#f87171',
                                border: `1px solid ${activa ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
                              }}
                            >
                              {activa ? 'Emitida' : 'Devuelta'}
                            </span>
                          </td>
                          <td style={{ padding: '14px 18px', fontWeight: '800', color: activa ? '#34d399' : '#94a3b8', textDecoration: activa ? 'none' : 'line-through', whiteSpace: 'nowrap' }}>
                            {formatearMonedaCLP(totalMonto)}
                          </td>
                          <td style={{ padding: '14px 18px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button type="button" onClick={() => handleVerBoletaTabla(orden)} style={{ padding: '5px 10px', borderRadius: '6px', border: '1px solid #38bdf8', background: 'transparent', color: '#38bdf8', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem' }}>
                                Ver
                              </button>
                              <button type="button" onClick={() => descargarBoletaPDF(orden)} style={{ padding: '5px 10px', borderRadius: '6px', border: 'none', backgroundColor: '#10b981', color: '#ffffff', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem' }}>
                                PDF
                              </button>
                              {activa && (
                                <button type="button" onClick={() => handleDevolverBoleta(orden)} style={{ padding: '5px 10px', borderRadius: '6px', border: '1px solid #f59e0b', background: 'rgba(245, 158, 11, 0.12)', color: '#fbbf24', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem' }}>
                                  Devolver
                                </button>
                              )}
                              <button type="button" onClick={() => handleEliminarBoleta(orden)} style={{ padding: '5px 10px', borderRadius: '6px', border: '1px solid #ef4444', background: 'rgba(239, 68, 68, 0.12)', color: '#f87171', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem' }}>
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* 6. REPORTES */}
        {tabActiva === 'reportes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
              <MetricCard titulo="Ingresos Netos Activos" valor={formatearMonedaCLP(totalVentas)} icono="📈" color="#10b981" />
              <MetricCard titulo="Boletas Activas" valor={boletasActivas.length} icono="📑" color="#38bdf8" />
              <MetricCard titulo="Ticket Promedio" valor={formatearMonedaCLP(ticketPromedio)} icono="🏷️" color="#f59e0b" />
              <MetricCard titulo="Valor Inventario" valor={formatearMonedaCLP(valorInventario)} icono="💎" color="#8b5cf6" />
            </div>

            <div style={{ ...contenedorTablaGamer, overflowX: 'auto' }}>
              <div style={{ padding: '20px', borderBottom: '1px solid #334155', fontWeight: '800', fontSize: '1.1rem', color: '#38bdf8' }}>
                📊 Resumen de Inventario por Categoría
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem', color: '#f8fafc', minWidth: '640px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#0f172a', borderBottom: '1px solid #334155', color: '#94a3b8', fontWeight: '700' }}>
                    <th style={{ padding: '16px 20px' }}>Categoría</th>
                    <th style={{ padding: '16px 20px', textAlign: 'center' }}>Juegos Registrados</th>
                    <th style={{ padding: '16px 20px', textAlign: 'center' }}>Unidades Disponibles</th>
                    <th style={{ padding: '16px 20px', textAlign: 'right' }}>Valor Total Estimado</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(categoriasResumen).length === 0 ? (
                    <tr><td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>No hay datos disponibles.</td></tr>
                  ) : (
                    Object.entries(categoriasResumen).map(([cat, data], idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #334155' }}>
                        <td style={{ padding: '16px 20px', fontWeight: '700', color: '#ffffff' }}>{cat}</td>
                        <td style={{ padding: '16px 20px', textAlign: 'center', color: '#94a3b8' }}>{data.cantidad} juegos</td>
                        <td style={{ padding: '16px 20px', textAlign: 'center', fontWeight: '700', color: data.stockTotal <= 5 ? '#ef4444' : '#34d399', whiteSpace: 'nowrap' }}>{data.stockTotal} u.</td>
                        <td style={{ padding: '16px 20px', textAlign: 'right', fontWeight: '800', color: '#ffffff', whiteSpace: 'nowrap' }}>{formatearMonedaCLP(data.valorTotal)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* MODALES */}
      {modalProductoOpen && (
        <ModalProducto
          alCerrar={() => setModalProductoOpen(false)}
          onSubmit={handleGuardarProducto}
          alGuardar={handleGuardarProducto}
          formData={formDataProducto}
          setFormData={setFormDataProducto}
          esEdicion={!!productoEditar}
        />
      )}

      {modalUsuarioOpen && (
        <ModalUsuario
          alCerrar={() => setModalUsuarioOpen(false)}
          alGuardar={handleGuardarUsuario}
          onSubmit={handleGuardarUsuario}
          formData={formDataUsuario}
          setFormData={setFormDataUsuario}
          esEdicion={!!usuarioEditar}
        />
      )}

      {modalBoletasCliente.open && (
        <ModalBoletasCliente
          cliente={modalBoletasCliente.cliente}
          boletas={modalBoletasCliente.boletas}
          alCerrar={handleCerrarHistorialCliente}
          alCerrarX={handleCerrarTodoBoletas}
          alVerDetalleOrden={handleVerDetalleDesdeHistorial}
          onDevolverBoleta={handleDevolverBoleta}
          onEliminarBoleta={handleEliminarBoleta}
        />
      )}

      {ordenSeleccionada && (
        <ModalDetalleBoleta
          orden={ordenSeleccionada}
          alCerrar={handleCerrarDetalleBoleta}
          alCerrarX={handleCerrarTodoBoletas}
          onDevolverBoleta={handleDevolverBoleta}
          onEliminarBoleta={handleEliminarBoleta}
        />
      )}

      <ModalMensajeAdmin modalMensaje={modalMensaje} setModalMensaje={setModalMensaje} />
    </div>
  );
};

const MetricCard = ({ titulo, valor, icono, color }) => (
  <div style={{ backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
    <div style={{ fontSize: '2rem', backgroundColor: '#0a0f1d', padding: '12px', borderRadius: '10px', border: '1px solid #334155' }}>{icono}</div>
    <div>
      <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>{titulo}</div>
      <div style={{ fontSize: '1.5rem', fontWeight: '800', color: color || '#ffffff', marginTop: '2px' }}>{valor}</div>
    </div>
  </div>
);

const contenedorTablaGamer = { backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', overflow: 'hidden' };

export default AdminDashboard;
