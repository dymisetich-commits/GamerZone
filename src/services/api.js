const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
  'http://localhost:8080/api';

const TOKEN_KEY = 'tokenGamerZone';

export const obtenerToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const guardarToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
  } catch {
    // Ignorar errores de almacenamiento
  }
};

export const limpiarToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignorar errores de almacenamiento
  }
};

const request = async (path, options = {}) => {
  const token = obtenerToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers
    });
  } catch {
    const netErr = new Error('No se pudo conectar con el servidor backend.');
    netErr.esErrorRed = true;
    throw netErr;
  }

  if (response.status === 204) {
    return null;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const apiErr = new Error(data?.message || `Error HTTP ${response.status}`);
    apiErr.status = response.status;
    throw apiErr;
  }

  return data;
};

export const apiAuth = {
  login: (identificador, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identificador, password })
    }),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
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
      body: JSON.stringify(producto)
    }),
  actualizar: (id, producto) =>
    request(`/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(producto)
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
      body: JSON.stringify(usuario)
    }),
  actualizar: (id, usuario) =>
    request(`/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(usuario)
    }),
  actualizarPerfil: (datos) =>
    request('/usuarios/perfil', {
      method: 'PUT',
      body: JSON.stringify(datos)
    }),
  cambiarBloqueo: (id, bloqueado) =>
    request(`/usuarios/${id}/bloqueo`, {
      method: 'PATCH',
      body: JSON.stringify({ bloqueado })
    }),
  cambiarRol: (id, rol) =>
    request(`/usuarios/${id}/rol`, {
      method: 'PATCH',
      body: JSON.stringify({ rol })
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
      body: JSON.stringify({ items, datosEntrega })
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
