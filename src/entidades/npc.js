import { distanciaManhattan } from '../mundo/distancia.js';

export class Npc {
  constructor({ id, x, y, radioPatrulla, velocidadCeldasPorSegundo, intervaloReplanificacionMs, logger }) {
    this.id = id;
    this.tipo = 'npc';
    this.x = x;
    this.y = y;
    this.origen = { x, y };
    this.objetivoActual = null;
    this.planActual = [];
    this.modo = 'patrulla';
    this.radioPatrulla = radioPatrulla;
    this.velocidadCeldasPorSegundo = velocidadCeldasPorSegundo;
    this.intervaloReplanificacionMs = intervaloReplanificacionMs;
    this.tiempoUltimaReplanificacion = 0;
    this.acumuladorMovimiento = 0;
    this.logger = logger;
    this.ultimoProblemaPddl = '';
    this.ultimoPlanTexto = '';
  }

  actualizarConfiguracion({ radioPatrulla, velocidadCeldasPorSegundo, intervaloReplanificacionMs }) {
    this.radioPatrulla = radioPatrulla;
    this.velocidadCeldasPorSegundo = velocidadCeldasPorSegundo;
    this.intervaloReplanificacionMs = intervaloReplanificacionMs;
  }

  establecerObjetivo(objetivo) {
    this.objetivoActual = objetivo;
    this.logger?.(`[NPC] ${this.id} nuevo objetivo: (${objetivo.x},${objetivo.y})`);
  }

  establecerPlan(planAcciones, planTexto) {
    this.planActual = Array.isArray(planAcciones) ? [...planAcciones] : [];
    this.ultimoPlanTexto = planTexto ?? '';
  }

  marcarReplanificacion(ahoraMs) {
    this.tiempoUltimaReplanificacion = ahoraMs;
  }

  necesitaReplanificar(ahoraMs) {
    const tiempoVencido = ahoraMs - this.tiempoUltimaReplanificacion >= this.intervaloReplanificacionMs;
    const sinPlan = this.planActual.length === 0;
    const sinObjetivo = !this.objetivoActual;
    const llegoAlObjetivo =
      this.objetivoActual && this.x === this.objetivoActual.x && this.y === this.objetivoActual.y;
    return tiempoVencido || sinPlan || sinObjetivo || llegoAlObjetivo;
  }

  estaDentroDePatrulla(celda) {
    return distanciaManhattan(this.origen, celda) <= this.radioPatrulla;
  }

  ejecutarPasoPlan(deltaSegundos, mundo) {
    this.acumuladorMovimiento += deltaSegundos;
    const intervaloMovimiento = 1 / Math.max(0.1, this.velocidadCeldasPorSegundo);
    if (this.acumuladorMovimiento < intervaloMovimiento) return;
    this.acumuladorMovimiento = 0;

    if (this.planActual.length === 0) return;
    const accion = this.planActual.shift();
    if (!accion || accion.tipo !== 'mover') return;

    const { hasta } = accion;
    if (mundo.esWalkable(hasta.x, hasta.y)) {
      this.x = hasta.x;
      this.y = hasta.y;
    }
  }
}
