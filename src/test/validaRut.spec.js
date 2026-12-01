import { validarRut, formatearRut } from '../utils/validaRut';

describe('Pruebas Unitarias - Utilidad validaRut (GamerZone)', () => {
  it('Debe validar correctamente R.U.T. chilenos válidos', () => {
    expect(validarRut('18.765.432-7')).toBeTrue();
    expect(validarRut('11.111.111-1')).toBeTrue();
    expect(validarRut('12345678-5')).toBeTrue();
  });

  it('Debe rechazar R.U.T. inválidos o incompletos', () => {
    expect(validarRut('')).toBeFalse();
    expect(validarRut(null)).toBeFalse();
    expect(validarRut('12345')).toBeFalse();
    expect(validarRut('18.765.432-9')).toBeFalse();
  });

  it('Debe formatear automáticamente el R.U.T. con puntos y guión', () => {
    expect(formatearRut('187654321')).toBe('18.765.432-1');
    expect(formatearRut('12345678k')).toBe('12.345.678-K');
  });
});
