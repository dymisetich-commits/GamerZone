import {
  apiClient,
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

  it('Debe guardar, obtener y limpiar el token JWT en sessionStorage', () => {
    expect(obtenerToken()).toBe('');
    guardarToken('jwt-test-123');
    expect(obtenerToken()).toBe('jwt-test-123');
    limpiarToken();
    expect(obtenerToken()).toBe('');
  });

  it('Debe enviar Authorization Bearer cuando existe token al consultar productos', async () => {
    guardarToken('jwt-abc');
    const requestSpy = spyOn(apiClient, 'request').and.returnValue(
      Promise.resolve({ status: 200, data: [{ id: 1, titulo: 'Elden Ring' }] })
    );

    const productos = await apiProductos.listar({ categoria: 'RPG y Mundo Abierto', q: 'elden' });
    expect(productos.length).toBe(1);
    expect(requestSpy).toHaveBeenCalled();

    const opciones = requestSpy.calls.mostRecent().args[0];
    expect(opciones.url).toContain('/productos?categoria=RPG+y+Mundo+Abierto&q=elden');
    expect(opciones.headers.Authorization).toBe('Bearer jwt-abc');
  });

  it('Debe propagar error de negocio cuando el servidor responde con HTTP 401', async () => {
    guardarToken('jwt-vencido');
    spyOn(apiClient, 'request').and.returnValue(
      Promise.reject({ response: { status: 401, data: { message: 'Credenciales inválidas' } } })
    );

    let errorCapturado = null;
    try {
      await apiAuth.login('no@existe.cl', 'wrong');
    } catch (err) {
      errorCapturado = err;
    }

    expect(errorCapturado).not.toBeNull();
    expect(errorCapturado.status).toBe(401);
    expect(obtenerToken()).toBe('');
    expect(errorCapturado.message).toBe('Credenciales inválidas');
  });

  it('Debe convertir un fallo de red en un error claro sin respuesta HTTP', async () => {
    spyOn(apiClient, 'request').and.returnValue(Promise.reject(new Error('Network Error')));

    let errorCapturado = null;
    try {
      await apiProductos.listar();
    } catch (err) {
      errorCapturado = err;
    }

    expect(errorCapturado).not.toBeNull();
    expect(errorCapturado.esErrorRed).toBeTrue();
    expect(errorCapturado.message).toBe('No se pudo conectar con el servidor backend.');
  });
});
