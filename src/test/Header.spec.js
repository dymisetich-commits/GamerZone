import React from 'react';
import { render, fireEvent, screen, act } from '@testing-library/react';
import Header from '../components/organisms/Header';

describe('Pruebas Unitarias - Componente Header (GamerZone)', () => {
  let mockNavegarA;
  let mockAbrirCarrito;
  let mockCerrarSesion;

  beforeEach(() => {
    mockNavegarA = jasmine.createSpy('navegarA');
    mockAbrirCarrito = jasmine.createSpy('abrirCarrito');
    mockCerrarSesion = jasmine.createSpy('cerrarSesion');
  });

  it('Debe renderizar la cantidad correcta de productos en el carrito y llamar a abrirCarrito', () => {
    render(
      <Header
        cantidadCarrito={3}
        abrirCarrito={mockAbrirCarrito}
        navegarA={mockNavegarA}
      />
    );

    const botonCarrito = screen.getByRole('button', { name: /Cart \( 3 \)/i });
    expect(botonCarrito).toBeTruthy();

    fireEvent.click(botonCarrito);
    expect(mockAbrirCarrito).toHaveBeenCalled();
  });

  it('Debe ejecutar la navegación en los enlaces principales y en el logo', () => {
    render(
      <Header
        seccionActiva="productos"
        navegarA={mockNavegarA}
      />
    );

    // Clic en el Logo
    const logoMarca = screen.getByText(/GAMER/i);
    fireEvent.click(logoMarca.closest('div'));
    expect(mockNavegarA).toHaveBeenCalledWith('home');

    // Clic en enlaces directos
    fireEvent.click(screen.getByText('Home'));
    expect(mockNavegarA).toHaveBeenCalledWith('home');

    fireEvent.click(screen.getByText('Productos'));
    expect(mockNavegarA).toHaveBeenCalledWith('productos');

    fireEvent.click(screen.getByText('Categorías'));
    expect(mockNavegarA).toHaveBeenCalledWith('productos', 'seccion-categorias');

    fireEvent.click(screen.getByText(/Nosotros/i));
    expect(mockNavegarA).toHaveBeenCalledWith('nosotros', 'sobre-gamerzone');

    fireEvent.click(screen.getByText('Blogs'));
    expect(mockNavegarA).toHaveBeenCalledWith('home', 'blogs');

    fireEvent.click(screen.getByText('Contacto'));
    expect(mockNavegarA).toHaveBeenCalledWith('home', 'contacto');
  });

  it('Debe manejar la interacción con el submenú de "Nosotros" y sus sub-enlaces', () => {
    render(<Header navegarA={mockNavegarA} />);

    const enlaceNosotros = screen.getByText(/Nosotros/i);
    const contenedorNosotros = enlaceNosotros.closest('div');

    act(() => {
      fireEvent.mouseEnter(contenedorNosotros);
    });

    const enlaceGamerZone = screen.getByText('GamerZone');
    act(() => {
      fireEvent.click(enlaceGamerZone);
    });
    expect(mockNavegarA).toHaveBeenCalledWith('nosotros', 'sobre-gamerzone');

    act(() => {
      fireEvent.mouseEnter(contenedorNosotros);
    });

    const enlaceEquipo = screen.getByText('Equipo GZ');
    act(() => {
      fireEvent.click(enlaceEquipo);
    });
    expect(mockNavegarA).toHaveBeenCalledWith('nosotros', 'equipo-gz');

    act(() => {
      fireEvent.mouseLeave(contenedorNosotros);
    });
    expect(screen.queryByText('GamerZone')).toBeNull();
  });

  it('Debe mostrar el saludo y llamar a cerrarSesion desde el menú de usuario cuando está autenticado', () => {
    render(
      <Header
        usuario="GamerRoot"
        cerrarSesion={mockCerrarSesion}
        navegarA={mockNavegarA}
      />
    );

    const botonUsuario = screen.getByRole('button', { name: /Hola, GamerRoot/i });
    expect(botonUsuario).toBeTruthy();

    act(() => {
      fireEvent.click(botonUsuario);
    });

    const botonSalir = screen.getByRole('button', { name: /Salir/i });
    fireEvent.click(botonSalir);
    expect(mockCerrarSesion).toHaveBeenCalled();
  });

  it('Debe permitir navegar a login y registro cuando no hay usuario autenticado', () => {
    render(<Header navegarA={mockNavegarA} />);

    fireEvent.click(screen.getByText('Iniciar sesión'));
    expect(mockNavegarA).toHaveBeenCalledWith('login');

    fireEvent.click(screen.getByText('Registrar usuario'));
    expect(mockNavegarA).toHaveBeenCalledWith('registro');
  });

  it('Debe tolerar la navegación de manera segura cuando la prop navegarA no es proporcionada', () => {
    render(<Header />);

    expect(() => {
      fireEvent.click(screen.getByText('Home'));
    }).not.toThrow();
  });

  it('Debe aplicar el color activo correspondiente según seccionActiva', () => {
    const { rerender } = render(<Header seccionActiva="home" />);
    expect(screen.getByText('Home').style.color).toBe('rgb(56, 189, 248)');

    rerender(<Header seccionActiva="nosotros" />);
    expect(screen.getByText(/Nosotros/i).style.color).toBe('rgb(56, 189, 248)');

    rerender(<Header seccionActiva="sobre-gamerzone" />);
    expect(screen.getByText(/Nosotros/i).style.color).toBe('rgb(56, 189, 248)');

    rerender(<Header seccionActiva="blogs" />);
    expect(screen.getByText('Blogs').style.color).toBe('rgb(56, 189, 248)');

    rerender(<Header seccionActiva="contacto" />);
    expect(screen.getByText('Contacto').style.color).toBe('rgb(56, 189, 248)');
  });
});
