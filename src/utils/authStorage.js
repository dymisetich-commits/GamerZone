export const USUARIOS_BASE_SEED = [
  {
    id: 1,
    rut: '18.765.432-1',
    nombre: 'Carlos Mendoza',
    email: 'carlos.mendoza@gmail.com',
    password: 'Cliente123!',
    clave: 'Cliente123!',
    direccion: 'Av. Providencia 1234',
    comuna: 'Providencia',
    provincia: 'Santiago',
    region: 'Región Metropolitana de Santiago',
    bloqueado: false,
    rol: 'usuario'
  },
  {
    id: 3,
    rut: '11.111.111-1',
    nombre: 'Administrador Principal',
    email: 'admin@gamerzone.cl',
    password: 'admin123',
    clave: 'admin123',
    direccion: 'Av. Providencia 1234',
    comuna: 'Santiago',
    provincia: 'Santiago',
    region: 'Región Metropolitana de Santiago',
    bloqueado: false,
    rol: 'admin',
    esAdmin: true,
    esAdminPrincipal: true
  }
];

export const normalizarRut = (rutStr) => {
  if (!rutStr) return '';
  return String(rutStr).replace(/[^0-9kK]/g, '').toLowerCase();
};

export const esUsuarioAdmin = (usr) => {
  if (!usr || typeof usr !== 'object') return false;
  const rol = String(usr.rol || usr.role || usr.tipo || '').toLowerCase().trim();
  return usr.esAdmin === true || rol === 'admin' || rol === 'administrador';
};

export const esAdminPrincipalProtegido = (usr) => {
  if (!usr) return false;
  const email = String(usr.email || '').toLowerCase().trim();
  return usr.esAdminPrincipal === true || email === 'admin@gamerzone.cl';
};

/**
 * Lee, sanitiza y sincroniza la lista completa de usuarios en localStorage
 * preservando correos, contraseñas y roles de clientes y administradores.
 */
export const obtenerUsuariosSincronizados = () => {
  try {
    const raw = localStorage.getItem('usuariosGamerZone');
    let lista = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(lista)) lista = [];

    const vistos = new Set();
    const resultado = [];

    for (const u of lista) {
      if (!u) continue;
      const emailKey = u.email ? String(u.email).toLowerCase().trim() : '';
      const rutKey = u.rut && u.rut !== 'Sin R.U.T.' && u.rut !== 'Sin RUT' ? normalizarRut(u.rut) : '';
      const idKey = u.id ? String(u.id) : '';
      const claveUnica = emailKey || rutKey || idKey;

      if (claveUnica && !vistos.has(claveUnica)) {
        vistos.add(claveUnica);
        const passwordActual = u.password || u.clave || u.pass || '';
        const esAdminFlag = esUsuarioAdmin(u);
        resultado.push({
          ...u,
          id: u.id || Date.now() + Math.floor(Math.random() * 1000),
          email: emailKey || u.email || '',
          password: passwordActual,
          clave: passwordActual,
          rol: esAdminFlag ? 'admin' : 'usuario',
          esAdmin: esAdminFlag
        });
      }
    }

    // Asegurar que existan las cuentas base (con sus credenciales si faltaban)
    for (const seed of USUARIOS_BASE_SEED) {
      const idx = resultado.findIndex(
        (u) => String(u.email || '').toLowerCase().trim() === seed.email.toLowerCase()
      );
      if (idx === -1) {
        resultado.push({ ...seed });
      } else if (!resultado[idx].password && !resultado[idx].clave) {
        resultado[idx] = {
          ...resultado[idx],
          password: seed.password,
          clave: seed.clave,
          esAdminPrincipal: seed.esAdminPrincipal || resultado[idx].esAdminPrincipal
        };
      }
    }

    localStorage.setItem('usuariosGamerZone', JSON.stringify(resultado));
    return resultado;
  } catch (e) {
    console.error('Error al sincronizar usuarios:', e);
    return [...USUARIOS_BASE_SEED];
  }
};

export const guardarUsuariosSincronizados = (lista) => {
  localStorage.setItem('usuariosGamerZone', JSON.stringify(lista));
  return lista;
};

/**
 * Parsea la fecha de una boleta a objeto Date válido para filtros por Día / Mes / Año.
 */
export const parseFechaBoleta = (boleta) => {
  if (!boleta) return null;
  if (boleta.fechaISO) {
    const d = new Date(boleta.fechaISO);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const fechaStr = String(boleta.fecha || boleta.fechaCompra || '').trim();
  if (!fechaStr) return null;

  // Soportar DD-MM-YYYY o DD/MM/YYYY (opcionalmente con HH:mm)
  const matchCL = fechaStr.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (matchCL) {
    const dia = parseInt(matchCL[1], 10);
    const mes = parseInt(matchCL[2], 10) - 1;
    const anio = parseInt(matchCL[3], 10);
    const d = new Date(anio, mes, dia);
    if (!Number.isNaN(d.getTime())) return d;
  }

  const dFallback = new Date(fechaStr);
  return Number.isNaN(dFallback.getTime()) ? null : dFallback;
};

export const coincidePeriodoBoleta = (boleta, periodo) => {
  if (!periodo || periodo === 'todos') return true;
  const fecha = parseFechaBoleta(boleta);
  if (!fecha) return false;
  const hoy = new Date();

  if (periodo === 'dia') {
    return (
      fecha.getFullYear() === hoy.getFullYear() &&
      fecha.getMonth() === hoy.getMonth() &&
      fecha.getDate() === hoy.getDate()
    );
  }
  if (periodo === 'mes') {
    return (
      fecha.getFullYear() === hoy.getFullYear() &&
      fecha.getMonth() === hoy.getMonth()
    );
  }
  if (periodo === 'anio') {
    return fecha.getFullYear() === hoy.getFullYear();
  }
  return true;
};

export const esBoletaActiva = (boleta) => {
  const est = String(boleta?.estado || 'Emitida').toLowerCase().trim();
  return est !== 'devuelta' && est !== 'anulada';
};
