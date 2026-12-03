import axios from 'axios';

const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
  '/api';

const TOKEN_KEY = 'tokenGamerZone';

export const obtenerToken = () => {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const guardarToken = (token) => {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_KEY, token);
    }
  } catch {
    // Ignorar errores de almacenamiento
  }
};

export const limpiarToken = () => {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignorar errores de almacenamiento
  }
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

const request = async (path, options = {}) => {
  const token = obtenerToken();
  try {
    const response = await apiClient.request({
      url: path,
      method: options.method || 'GET',
      data: options.data,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
    return response.status === 204 ? null : response.data;
  } catch (error) {
    if (!error?.response) {
      const netErr = new Error('No se pudo conectar con el servidor backend.');
      netErr.esErrorRed = true;
      throw netErr;
    }
    if (error.response.status === 401) limpiarToken();
    const apiErr = new Error(error.response.data?.message || `Error HTTP ${error.response.status}`);
    apiErr.status = error.response.status;
    throw apiErr;
  }
};

export const apiAuth = {
  login: (identificador, password) =>
    request('/auth/login', {
      method: 'POST',
      data: { identificador, password }
    }),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      data: payload
    }),
  me: () => request('/auth/me')
};

export const apiProductos = {
  listar: ({ categoria, q } = {}) => {
    const params = new URLSearchParams();
    if (categoria && categoria !== 'Todas') params.set('categoria', categoria);
    if (q) params.set('q', q);
    const qs = params.toString();
    return request(`/productos${qs ? `?${qs}` : ''}`);
  },
  obtenerPorId: (id) => request(`/productos/${id}`),
  crear: (producto) =>
    request('/productos', {
      method: 'POST',
      data: producto
    }),
  actualizar: (id, producto) =>
    request(`/productos/${id}`, {
      method: 'PUT',
      data: producto
    }),
  eliminar: (id) =>
    request(`/productos/${id}`, {
      method: 'DELETE'
    })
};

export const apiUsuarios = {
  listar: () => request('/usuarios'),
  crear: (usuario) =>
    request('/usuarios', {
      method: 'POST',
      data: usuario
    }),
  actualizar: (id, usuario) =>
    request(`/usuarios/${id}`, {
      method: 'PUT',
      data: usuario
    }),
  actualizarPerfil: (datos) =>
    request('/usuarios/perfil', {
      method: 'PUT',
      data: datos
    }),
  cambiarBloqueo: (id, bloqueado) =>
    request(`/usuarios/${id}/bloqueo`, {
      method: 'PATCH',
      data: { bloqueado }
    }),
  cambiarRol: (id, rol) =>
    request(`/usuarios/${id}/rol`, {
      method: 'PATCH',
      data: { rol }
    }),
  eliminar: (id) =>
    request(`/usuarios/${id}`, {
      method: 'DELETE'
    })
};

export const apiBoletas = {
  crear: (items, datosEntrega) =>
    request('/boletas', {
      method: 'POST',
      data: { items, datosEntrega }
    }),
  misBoletas: () => request('/boletas/mis-boletas'),
  listarTodas: ({ periodo = 'todos', q = '' } = {}) => {
    const params = new URLSearchParams();
    if (periodo) params.set('periodo', periodo);
    if (q) params.set('q', q);
    return request(`/boletas?${params.toString()}`);
  },
  listarPorUsuario: (usuarioId) => request(`/boletas/usuario/${usuarioId}`),
  devolver: (id) =>
    request(`/boletas/${id}/devolver`, {
      method: 'PATCH'
    }),
  eliminar: (id) =>
    request(`/boletas/${id}`, {
      method: 'DELETE'
    })
};

export const apiReportes = {
  resumen: () => request('/reportes/resumen')
};

export default API_BASE_URL;
