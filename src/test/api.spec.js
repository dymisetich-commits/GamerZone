import {
  apiAuth,
  apiProductos,
  guardarToken,
  obtenerToken,
  limpiarToken
} from '../services/api';

describe('Pruebas Unitarias - Cliente API REST (GamerZone)', () => {
  beforeEach(() => {
    limpiarToken();
  });

  afterEach(() => {
    limpiarToken();
  });

  it('Debe guardar, obtener y limpiar el token JWT en localStorage', () => {
    expect(obtenerToken()).toBe('');
    guardarToken('jwt-test-123');
    expect(obtenerToken()).toBe('jwt-test-123');
    limpiarToken();
    expect(obtenerToken()).toBe('');
  });

  it('Debe enviar Authorization Bearer cuando existe token al consultar productos', async () => {
    guardarToken('jwt-abc');
    const fetchSpy = spyOn(window, 'fetch').and.returnValue(
      Promise.resolve(
        new Response(JSON.stringify([{ id: 1, titulo: 'Elden Ring' }]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })
      )
    );

    const productos = await apiProductos.listar({ categoria: 'RPG y Mundo Abierto', q: 'elden' });
    expect(productos.length).toBe(1);
    expect(fetchSpy).toHaveBeenCalled();

    const [urlLlamada, opciones] = fetchSpy.calls.mostRecent().args;
    expect(urlLlamada).toContain('/productos?categoria=RPG+y+Mundo+Abierto&q=elden');
    expect(opciones.headers.Authorization).toBe('Bearer jwt-abc');
  });

  it('Debe propagar error de negocio cuando el servidor responde con HTTP 401', async () => {
    spyOn(window, 'fetch').and.returnValue(
      Promise.resolve(
        new Response(JSON.stringify({ message: 'Credenciales inválidas' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        })
      )
    );

    let errorCapturado = null;
    try {
      await apiAuth.login('no@existe.cl', 'wrong');
    } catch (err) {
      errorCapturado = err;
    }

    expect(errorCapturado).not.toBeNull();
    expect(errorCapturado.status).toBe(401);
    expect(errorCapturado.message).toBe('Credenciales inválidas');
  });
});
