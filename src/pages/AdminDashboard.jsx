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
} from '../data/productosData';
import {
  esUsuarioAdmin,
  esAdminPrincipalProtegido,
  coincidePeriodoBoleta,
  esBoletaActiva
} from '../utils/authStorage';
import { descargarBoletaPDF } from '../utils/boletaPdf';
import { apiAuth, apiBoletas, apiProductos, apiReportes, apiUsuarios, limpiarToken, obtenerToken } from '../services/api';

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

const obtenerIdBoleta = (b) => String(b?.numBoleta || b?.idBoleta || b?.id || '');

const AdminDashboard = ({ navegarA, alCerrarSesion, usuarioActual, alAutenticar }) => {
  const [esAdminAutenticado, setEsAdminAutenticado] = useState(() => Boolean(obtenerToken()));

  const [tabActiva, setTabActiva] = useState('dashboard');
  const [subTabUsuarios, setSubTabUsuarios] = useState('clientes');
  const [filtroEstadoStock, setFiltroEstadoStock] = useState('todos');
  const [filtroPeriodoBoletas, setFiltroPeriodoBoletas] = useState('todos');
  const [busquedaBoletas, setBusquedaBoletas] = useState('');

  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [historialCompras, setHistorialCompras] = useState([]);
  const [resumenBackend, setResumenBackend] = useState(null);
  const [errorCarga, setErrorCarga] = useState('');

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

  const usuarioSesionObj = null;

  const cargarDatos = useCallback(async () => {
    if (obtenerToken() && esAdminAutenticado) {
      try {
        const perfil = await apiAuth.me();
        if (!esUsuarioAdmin(perfil)) {
          limpiarToken();
          setEsAdminAutenticado(false);
          return;
        }
        const [prodsApi, usrsApi, bolsApi, resumenApi] = await Promise.all([
          apiProductos.listar(),
          apiUsuarios.listar(),
          apiBoletas.listarTodas(),
          apiReportes.resumen()
        ]);
        setProductos(Array.isArray(prodsApi) ? prodsApi : []);
        setUsuarios(Array.isArray(usrsApi) ? usrsApi : []);
        setHistorialCompras(Array.isArray(bolsApi) ? bolsApi : []);
        setResumenBackend(resumenApi);
        setErrorCarga('');
        return;
      } catch (err) {
        setErrorCarga(err.message || 'No se pudieron cargar los datos administrativos desde el servidor.');
        setProductos([]);
        setUsuarios([]);
        setHistorialCompras([]);
        setResumenBackend(null);
        return;
      }
    }

    setErrorCarga('Inicia sesión como administrador para consultar el backend.');
    setProductos([]);
    setHistorialCompras([]);
    setUsuarios([]);
    setResumenBackend(null);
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
        if (!obtenerToken()) return;
        try {
          await apiProductos.eliminar(prod.id);
        } catch (err) {
          setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
          return;
        }
        const nuevosProductos = productos.filter((p) => p.id !== prod.id);
        setProductos(nuevosProductos);
      }
    });
  };

  const handleGuardarProducto = async (e) => {
    e?.preventDefault();
    if (!obtenerToken()) return;
    const payload = {
      codigo: formDataProducto.codigo,
      titulo: formDataProducto.titulo || formDataProducto.nombre,
      categoria: formDataProducto.categoria,
      plataforma: formDataProducto.plataforma,
      precio: parsePrecioLimpio(formDataProducto.precio),
      stock: parsePrecioLimpio(formDataProducto.stock),
      imagen: formDataProducto.imagen,
      descripcion: formDataProducto.descripcion
    };
    try {
      const guardado = productoEditar
        ? await apiProductos.actualizar(productoEditar.id, payload)
        : await apiProductos.crear(payload);
      setProductos((prev) => productoEditar
        ? prev.map((producto) => producto.id === guardado.id ? guardado : producto)
        : [...prev, guardado]);
      setModalProductoOpen(false);
    } catch (err) {
      setModalMensaje({ open: true, tipo: 'error', titulo: 'Error al guardar juego', mensaje: err.message });
    }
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
    e?.preventDefault();
    if (!obtenerToken()) return;
    const email = String(formDataUsuario.email || '').toLowerCase().trim();
    const payload = {
      rut: formDataUsuario.rut, nombre: formDataUsuario.nombre, email,
      direccion: formDataUsuario.direccion, region: formDataUsuario.region,
      provincia: formDataUsuario.provincia, comuna: formDataUsuario.comuna,
      bloqueado: Boolean(formDataUsuario.bloqueado), rol: formDataUsuario.rol,
      password: String(formDataUsuario.password || '').trim() || null
    };
    try {
      const guardado = usuarioEditar
        ? await apiUsuarios.actualizar(usuarioEditar.id, payload)
        : await apiUsuarios.crear(payload);
      setUsuarios((prev) => usuarioEditar
        ? prev.map((usuario) => usuario.id === usuarioEditar.id ? guardado : usuario)
        : [...prev, guardado]);
      setModalUsuarioOpen(false);
    } catch (err) {
      setModalMensaje({ open: true, tipo: 'error', titulo: 'Error al guardar usuario', mensaje: err.message });
    }
  };

  const handlePromoverARol = (usr, nuevoRol) => {
    setModalMensaje({
      open: true, tipo: 'confirm', titulo: 'Cambiar Rol de Usuario',
      mensaje: `¿Confirmas cambiar el rol de "${usr.nombre}" (${usr.email})?`,
      onConfirmar: async () => {
        try {
          const actualizado = await apiUsuarios.cambiarRol(usr.id, nuevoRol);
          setUsuarios((prev) => prev.map((usuario) => usuario.id === usr.id ? actualizado : usuario));
        } catch (err) {
          setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
        }
      }
    });
  };

  const handleEliminarUsuario = (usr) => {
    if (esAdminPrincipalProtegido(usr)) {
      setModalMensaje({ open: true, tipo: 'error', titulo: 'Acción protegida', mensaje: 'No puedes eliminar al administrador principal.' });
      return;
    }
    setModalMensaje({
      open: true, tipo: 'confirm', titulo: 'Eliminar Usuario',
      mensaje: `¿Estás seguro de eliminar la cuenta de "${usr.nombre}" (${usr.email})?`,
      onConfirmar: async () => {
        try {
          await apiUsuarios.eliminar(usr.id);
          setUsuarios((prev) => prev.filter((usuario) => usuario.id !== usr.id));
        } catch (err) {
          setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
        }
      }
    });
  };

  const handleToggleBloquearUsuario = async (idOEmail) => {
    const target = usuarios.find((usuario) => usuario.id === idOEmail || usuario.email === idOEmail);
    if (!target?.id) return;
    try {
      const actualizado = await apiUsuarios.cambiarBloqueo(target.id, !target.bloqueado);
      setUsuarios((prev) => prev.map((usuario) => usuario.id === target.id ? actualizado : usuario));
    } catch (err) {
      setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
    }
  };

  // MANEJO DE BOLETAS
  const handleDevolverBoleta = (boleta) => {
    const id = obtenerIdBoleta(boleta);
    if (!esBoletaActiva(boleta) || !boleta.id) return;
    setModalMensaje({
      open: true, tipo: 'confirm', titulo: 'Registrar devolución de boleta',
      mensaje: `¿Confirmas la devolución de la boleta #${id}?`,
      onConfirmar: async () => {
        try {
          const devuelta = await apiBoletas.devolver(boleta.id);
          setHistorialCompras((prev) => prev.map((item) => item.id === devuelta.id ? devuelta : item));
          if (ordenSeleccionada?.id === devuelta.id) setOrdenSeleccionada(devuelta);
          setProductos(await apiProductos.listar());
        } catch (err) {
          setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
        }
      }
    });
  };

  const handleEliminarBoleta = (boleta) => {
    const id = obtenerIdBoleta(boleta);
    if (!boleta.id) return;
    setModalMensaje({
      open: true, tipo: 'confirm', titulo: 'Eliminar boleta',
      mensaje: `¿Estás seguro de eliminar la boleta #${id}?`,
      onConfirmar: async () => {
        try {
          await apiBoletas.eliminar(boleta.id);
          setHistorialCompras((prev) => prev.filter((item) => item.id !== boleta.id));
          if (ordenSeleccionada?.id === boleta.id) setOrdenSeleccionada(null);
        } catch (err) {
          setModalMensaje({ open: true, tipo: 'error', titulo: 'Error', mensaje: err.message });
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
  const totalVentasCalculadas = boletasActivas.reduce(
    (sum, ord) => sum + parsePrecioLimpio(ord?.total || ord?.montoTotal || ord?.totalPagar),
    0
  );
  const valorInventarioCalculado = productos.reduce(
    (sum, p) => sum + parsePrecioLimpio(p.precio) * parsePrecioLimpio(p.stock),
    0
  );
  const totalVentas = Number(resumenBackend?.totalVentas ?? totalVentasCalculadas);
  const valorInventario = Number(resumenBackend?.valorInventario ?? valorInventarioCalculado);
  const ticketPromedio = Number(resumenBackend?.ticketPromedio ?? (boletasActivas.length > 0 ? Math.round(totalVentas / boletasActivas.length) : 0));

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
        {errorCarga && <p role="alert" style={{ color: '#fecaca' }}>{errorCarga}</p>}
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
                <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#fca5a5' }}>🔴 CRÍTICO / AGOTADO (¤ 5 u.)</div>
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
              <button type="button" onClick={() => setFiltroEstadoStock('optimo')} style={{ padding: '6px 14px', borderRadius: '20px', border: '1px solid #10b981', backgroundColor: filtroEstadoStock === 'optimo' ? 'rgba(16, 185, 129, 0.3)' : '#0f172a', color: '#86efac', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}>🟢 Ã“ptimo ({productosOptimos.length})</button>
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

        {/* 5. BOLETAS Y VENTAS (CON FILTROS DÍA/MES/AÃ‘O, BÃšSQUEDA, DEVOLUCIÃ“N, ELIMINACIÃ“N Y PDF) */}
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
              <MetricCard titulo="Ticket Promedio" valor={formatearMonedaCLP(ticketPromedio)} icono="?" color="#f59e0b" />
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
