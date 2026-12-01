import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import Productos from '../pages/Productos';

describe('Pruebas Unitarias - Página Productos (GamerZone)', () => {
  const imagenBase64 = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const catalogoMock = [
    {
      id: 1,
      codigo: 'GZ-0001',
      titulo: 'Elden Ring',
      categoria: 'RPG y Mundo Abierto',
      plataforma: 'PC',
      precio: 44990,
      stock: 10,
      imagen: imagenBase64,
      descripcion: 'RPG de acción'
    },
    {
      id: 2,
      codigo: 'GZ-0002',
      titulo: 'Tekken 7',
      categoria: 'Lucha',
      plataforma: 'PS4',
      precio: 19990,
      stock: 0,
      imagen: imagenBase64,
      descripcion: 'Juego de lucha'
    }
  ];

  it('Debe renderizar los productos, filtrar por búsqueda y agregar al carrito', () => {
    const mockAgregar = jasmine.createSpy('agregarAlCarrito');
    const mockVerDetalle = jasmine.createSpy('verDetalle');

    render(
      <Productos
        productos={catalogoMock}
        agregarAlCarrito={mockAgregar}
        verDetalle={mockVerDetalle}
      />
    );

    expect(screen.getByText('Elden Ring')).toBeTruthy();
    expect(screen.getByText('Tekken 7')).toBeTruthy();
    expect(screen.getByText('Sin stock')).toBeTruthy();

    const inputBuscar = screen.getByLabelText('Buscar juegos');
    fireEvent.change(inputBuscar, { target: { value: 'Elden' } });

    expect(screen.getByText('Elden Ring')).toBeTruthy();
    expect(screen.queryByText('Tekken 7')).toBeNull();

    fireEvent.click(screen.getByText('Añadir al carrito'));
    expect(mockAgregar).toHaveBeenCalledWith(catalogoMock[0]);
  });

  it('Debe mostrar estado vacío si la búsqueda no tiene coincidencias y permitir limpiar filtros', () => {
    render(<Productos productos={catalogoMock} />);

    const inputBuscar = screen.getByLabelText('Buscar juegos');
    fireEvent.change(inputBuscar, { target: { value: 'JuegoInexistenteXYZ' } });

    expect(screen.getByText('No encontramos juegos con esos filtros')).toBeTruthy();
    fireEvent.click(screen.getByText('Ver todos los juegos'));
    expect(screen.getByText('Elden Ring')).toBeTruthy();
  });
});
