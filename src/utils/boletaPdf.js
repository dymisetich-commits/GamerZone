import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const parseNumero = (val) => {
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  const num = parseInt(String(val ?? '0').replace(/\D/g, ''), 10);
  return Number.isNaN(num) ? 0 : num;
};

const formatCLP = (monto) => `$${parseNumero(monto).toLocaleString('es-CL')}`;

/**
 * Resuelve los datos completos del cliente y los ítems de una boleta
 * y genera/descarga un documento PDF profesional con jsPDF + autoTable.
 */
export const descargarBoletaPDF = (orden) => {
  if (!orden) return;

  const usuariosLocales = JSON.parse(localStorage.getItem('usuariosGamerZone') || '[]');
  const usuarioSesion = JSON.parse(
    localStorage.getItem('usuarioGamerZone') ||
    localStorage.getItem('usuarioSesionGamerZone') ||
    '{}'
  );

  const emailCliente =
    orden.email ||
    orden.datosEntrega?.email ||
    usuarioSesion.email ||
    'No registrado';

  const nombreCliente =
    orden.usuario ||
    orden.cliente ||
    orden.nombreCliente ||
    orden.datosEntrega?.nombre ||
    usuarioSesion.nombre ||
    'Cliente GamerZone';

  const usuarioEncontrado = usuariosLocales.find(
    (u) =>
      (emailCliente !== 'No registrado' &&
        String(u.email || '').toLowerCase().trim() === String(emailCliente).toLowerCase().trim()) ||
      (nombreCliente &&
        String(u.nombre || '').toLowerCase().trim() === String(nombreCliente).toLowerCase().trim())
  );

  let rutCliente = 'Sin R.U.T.';
  if (orden.rut && orden.rut !== '11.111.111-1' && orden.rut !== 'Sin R.U.T.' && orden.rut !== 'Sin RUT') {
    rutCliente = orden.rut;
  } else if (orden.datosEntrega?.rut && orden.datosEntrega.rut !== '11.111.111-1') {
    rutCliente = orden.datosEntrega.rut;
  } else if (usuarioEncontrado?.rut) {
    rutCliente = usuarioEncontrado.rut;
  } else if (usuarioSesion?.rut) {
    rutCliente = usuarioSesion.rut;
  }

  const direccionCliente =
    orden.datosEntrega && typeof orden.datosEntrega === 'object'
      ? [
          orden.datosEntrega.direccion || '',
          orden.datosEntrega.comuna || '',
          orden.datosEntrega.region || ''
        ]
          .filter(Boolean)
          .join(', ') || 'Retiro en Tienda'
      : orden.direccion || 'Retiro en Tienda';

  const numBoleta = orden.numBoleta || orden.idBoleta || orden.id || Math.floor(100000 + Math.random() * 900000);
  const fechaEmision = orden.fecha || orden.fechaCompra || new Date().toLocaleDateString('es-CL');
  const horaEmision = orden.hora || (orden.fechaISO ? new Date(orden.fechaISO).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }) : '');
  const fechaCompleta = horaEmision && !String(fechaEmision).includes(':')
    ? `${fechaEmision} ${horaEmision}`
    : fechaEmision;

  const estado = orden.estado || 'Emitida';
  const esDevuelta = estado.toLowerCase() === 'devuelta';

  const listaProductos = orden.productos || orden.items || orden.carrito || [];
  const totalBruto = parseNumero(orden.total || orden.montoTotal || orden.totalPagar);
  const montoNeto = Math.round(totalBruto / 1.19);
  const montoIVA = totalBruto - montoNeto;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Banda superior GamerZone
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 38, 'F');

  doc.setTextColor(56, 189, 248);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('GAMERZONE', 14, 17);

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('GamerZone SpA  |  R.U.T. 76.543.210-K', 14, 24);
  doc.text('Giro: Venta de Videojuegos Digitales y Equipamiento Gamer', 14, 29);
  doc.text('Av. Providencia 1234, Santiago, Chile  |  www.gamerzone.cl', 14, 34);

  // Recuadro SII / N° Boleta a la derecha
  doc.setDrawColor(239, 68, 68);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(pageWidth - 74, 7, 60, 24, 2, 2, 'FD');

  doc.setTextColor(220, 38, 38);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('R.U.T. 76.543.210-K', pageWidth - 44, 14, { align: 'center' });
  doc.setFontSize(10);
  doc.text('BOLETA ELECTRÓNICA', pageWidth - 44, 20, { align: 'center' });
  doc.setFontSize(11);
  doc.text(`N° ${numBoleta}`, pageWidth - 44, 27, { align: 'center' });

  // Línea divisoria acento celeste
  doc.setDrawColor(0, 112, 243);
  doc.setLineWidth(0.8);
  doc.line(14, 43, pageWidth - 14, 43);

  // Badge de Estado y Emisión
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  if (esDevuelta) {
    doc.setFillColor(254, 226, 226);
    doc.setTextColor(185, 28, 28);
  } else {
    doc.setFillColor(209, 250, 229);
    doc.setTextColor(4, 120, 87);
  }
  doc.roundedRect(14, 47, 46, 8, 2, 2, 'F');
  doc.text(`ESTADO: ${estado.toUpperCase()}`, 37, 52.5, { align: 'center' });

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Fecha y hora de emisión: ${fechaCompleta}`, pageWidth - 14, 52.5, { align: 'right' });

  if (esDevuelta && orden.fechaDevolucion) {
    doc.setTextColor(185, 28, 28);
    doc.setFontSize(8.5);
    doc.text(`Fecha de devolución: ${orden.fechaDevolucion}`, pageWidth - 14, 57.5, { align: 'right' });
  }

  // Caja datos del cliente
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(14, 60, pageWidth - 28, 28, 2, 2, 'FD');

  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text('DATOS DEL CLIENTE', 18, 66);

  doc.setFont('helvetica', 'bold');
  doc.text('Nombre:', 18, 73);
  doc.text('Correo:', 18, 79);
  doc.text('Dirección:', 18, 85);

  doc.setFont('helvetica', 'normal');
  doc.text(String(nombreCliente).slice(0, 42), 38, 73);
  doc.text(String(emailCliente).slice(0, 42), 38, 79);
  doc.text(String(direccionCliente).slice(0, 68), 38, 85);

  doc.setFont('helvetica', 'bold');
  doc.text('R.U.T.:', 120, 73);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 112, 243);
  doc.text(String(rutCliente), 136, 73);

  // Tabla detallada de juegos
  const filasTabla = listaProductos.map((p, idx) => {
    const precioUnit = parseNumero(p.precio);
    const cant = Number(p.cantidad) || 1;
    const subtotal = precioUnit * cant;
    return [
      p.codigo || `GZ-${String(p.id || idx + 1).padStart(4, '0')}`,
      p.titulo || p.nombre || 'Videojuego',
      cant,
      formatCLP(precioUnit),
      formatCLP(subtotal)
    ];
  });

  autoTable(doc, {
    startY: 94,
    head: [['Código', 'Juego / Título', 'Cant.', 'Precio Unit.', 'Subtotal']],
    body: filasTabla.length > 0 ? filasTabla : [['-', 'Sin ítems registrados', 0, '$0', '$0']],
    theme: 'grid',
    headStyles: {
      fillColor: [0, 112, 243],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9.5
    },
    bodyStyles: {
      textColor: [15, 23, 42],
      fontSize: 9
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 24, textColor: [100, 116, 139] },
      1: { cellWidth: 'auto', fontStyle: 'bold' },
      2: { cellWidth: 16, halign: 'center' },
      3: { cellWidth: 30, halign: 'right' },
      4: { cellWidth: 32, halign: 'right', fontStyle: 'bold' }
    },
    margin: { left: 14, right: 14 }
  });

  // Caja de Totales (Neto, IVA, Total)
  const finalY = (doc.lastAutoTable?.finalY || 130) + 8;
  const boxX = pageWidth - 82;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(boxX, finalY, 68, 28, 2, 2, 'FD');

  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.text('Monto Neto:', boxX + 4, finalY + 7);
  doc.text(formatCLP(montoNeto), boxX + 64, finalY + 7, { align: 'right' });

  doc.text('I.V.A. (19%):', boxX + 4, finalY + 14);
  doc.text(formatCLP(montoIVA), boxX + 64, finalY + 14, { align: 'right' });

  doc.setDrawColor(0, 112, 243);
  doc.line(boxX + 4, finalY + 17.5, boxX + 64, finalY + 17.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('TOTAL:', boxX + 4, finalY + 24);
  doc.setTextColor(16, 185, 129);
  doc.text(formatCLP(totalBruto), boxX + 64, finalY + 24, { align: 'right' });

  // Pie de página
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setDrawColor(203, 213, 225);
  doc.setLineDashPattern([2, 2], 0);
  doc.line(14, pageHeight - 24, pageWidth - 14, pageHeight - 24);
  doc.setLineDashPattern([], 0);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'El I.V.A. de esta boleta ha sido retenido y declarado conforme a la normativa vigente del S.I.I.',
    pageWidth / 2,
    pageHeight - 17,
    { align: 'center' }
  );
  doc.text(
    '¡Gracias por elegir GamerZone! Soporte y consultas: contacto@gamerzone.cl | www.gamerzone.cl',
    pageWidth / 2,
    pageHeight - 11.5,
    { align: 'center' }
  );

  doc.save(`Boleta_GamerZone_${numBoleta}.pdf`);
};
