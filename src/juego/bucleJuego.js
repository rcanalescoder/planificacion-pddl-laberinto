import { RelojSimulacion } from './reloj.js';

export class BucleJuego {
  constructor({ ticksPorSegundo, onTick, onRender }) {
    this.reloj = new RelojSimulacion(ticksPorSegundo);
    this.onTick = onTick;
    this.onRender = onRender;
    this.ultimoTiempo = 0;
    this.idAnimacion = null;
    this.enEjecucion = false;
    this.modoPasoAPaso = false;
  }

  establecerTicksPorSegundo(ticksPorSegundo) {
    this.reloj.establecerTicksPorSegundo(ticksPorSegundo);
  }

  establecerModoPasoAPaso(activar) {
    this.modoPasoAPaso = activar;
  }

  iniciar() {
    if (this.enEjecucion) return;
    this.enEjecucion = true;
    this.ultimoTiempo = performance.now();
    this.idAnimacion = requestAnimationFrame((t) => this.bucle(t));
  }

  detener() {
    this.enEjecucion = false;
    if (this.idAnimacion) cancelAnimationFrame(this.idAnimacion);
    this.idAnimacion = null;
  }

  avanzarUnTick() {
    this.onTick(this.reloj.deltaFijoSegundos, performance.now());
    this.onRender();
  }

  bucle(tiempoActual) {
    if (!this.enEjecucion) return;
    const deltaRealSegundos = Math.min((tiempoActual - this.ultimoTiempo) / 1000, 0.25);
    this.ultimoTiempo = tiempoActual;

    if (!this.modoPasoAPaso) {
      this.reloj.acumular(deltaRealSegundos);
      const ticks = this.reloj.consumirTicksDisponibles();
      for (let i = 0; i < ticks; i += 1) {
        this.onTick(this.reloj.deltaFijoSegundos, tiempoActual);
      }
    }

    this.onRender();
    this.idAnimacion = requestAnimationFrame((t) => this.bucle(t));
  }
}
