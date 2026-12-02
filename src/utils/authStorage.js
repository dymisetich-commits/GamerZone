export const normalizarRut = (rutStr) => String(rutStr || '').replace(/[^0-9kK]/g, '').toLowerCase();

export const esUsuarioAdmin = (usuario) => {
  if (!usuario || typeof usuario !== 'object') return false;
  const rol = String(usuario.rol || usuario.role || usuario.tipo || '').toLowerCase().trim();
  return rol === 'admin' || rol === 'administrador';
};

export const esAdminPrincipalProtegido = (usuario) =>
  usuario?.esAdminPrincipal === true || String(usuario?.email || '').toLowerCase().trim() === 'admin@gamerzone.cl';

export const parseFechaBoleta = (boleta) => {
  if (!boleta) return null;
  const fecha = new Date(boleta.fechaISO || boleta.fecha || boleta.fechaCompra || '');
  return Number.isNaN(fecha.getTime()) ? null : fecha;
};

export const coincidePeriodoBoleta = (boleta, periodo) => {
  if (!periodo || periodo === 'todos') return true;
  const fecha = parseFechaBoleta(boleta);
  if (!fecha) return false;
  const hoy = new Date();
  if (periodo === 'dia') return fecha.toDateString() === hoy.toDateString();
  if (periodo === 'mes') return fecha.getFullYear() === hoy.getFullYear() && fecha.getMonth() === hoy.getMonth();
  if (periodo === 'anio') return fecha.getFullYear() === hoy.getFullYear();
  return true;
};

export const esBoletaActiva = (boleta) => !['devuelta', 'anulada'].includes(String(boleta?.estado || 'Emitida').toLowerCase().trim());
