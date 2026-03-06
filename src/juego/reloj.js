export class RelojSimulacion {
  constructor(ticksPorSegundo = 10) {
    this.establecerTicksPorSegundo(ticksPorSegundo);
    this.acumulador = 0;
  }

  establecerTicksPorSegundo(ticksPorSegundo) {
    this.ticksPorSegundo = Math.max(1, ticksPorSegundo);
    this.deltaFijoSegundos = 1 / this.ticksPorSegundo;
  }

  acumular(deltaRealSegundos) {
    this.acumulador += deltaRealSegundos;
  }

  consumirTicksDisponibles(maximoTicks = 10) {
    let ticks = 0;
    while (this.acumulador >= this.deltaFijoSegundos && ticks < maximoTicks) {
      this.acumulador -= this.deltaFijoSegundos;
      ticks += 1;
    }
    return ticks;
  }
}
