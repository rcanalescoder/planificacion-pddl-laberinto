import { puedeMoverA } from '../mundo/colisiones.js';

export class Jugador {
  constructor({ x, y, velocidadCeldasPorSegundo = 3 }) {
    this.tipo = 'jugador';
    this.x = x;
    this.y = y;
    this.velocidadCeldasPorSegundo = velocidadCeldasPorSegundo;
    this.acumuladorMovimiento = 0;
    this.direccionPendiente = { dx: 0, dy: 0 };
  }

  establecerVelocidad(velocidadCeldasPorSegundo) {
    this.velocidadCeldasPorSegundo = Math.max(0.1, velocidadCeldasPorSegundo);
  }

  establecerDireccion(dx, dy) {
    this.direccionPendiente = { dx, dy };
  }

  actualizar(deltaSegundos, mundo) {
    this.acumuladorMovimiento += deltaSegundos;
    const intervaloMovimiento = 1 / this.velocidadCeldasPorSegundo;
    if (this.acumuladorMovimiento < intervaloMovimiento) return;
    this.acumuladorMovimiento = 0;

    const nx = this.x + this.direccionPendiente.dx;
    const ny = this.y + this.direccionPendiente.dy;
    if (puedeMoverA(mundo, nx, ny)) {
      this.x = nx;
      this.y = ny;
    }
  }
}
