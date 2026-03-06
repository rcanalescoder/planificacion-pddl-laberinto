const VALORES_PREDETERMINADOS = {
  tamanoCuadricula: 100,
  anchoPasillo: 3,
  densidadLaberinto: 0.35,
  numeroAgentes: 1,
  radioPatrulla: 20,
  rangoVision: 5,
  velocidadJugadorCeldasPorSegundo: 3,
  velocidadNpcCeldasPorSegundo: 1,
  ticksPorSegundoSimulacion: 10,
  intervaloReplanificacionMs: 500,
  mostrarDebug: true,
  modoPasoAPaso: false
};

export const LIMITES_CONFIGURACION = {
  tamanoCuadricula: { min: 25, max: 160, step: 1 },
  anchoPasillo: { min: 1, max: 7, step: 1 },
  densidadLaberinto: { min: 0.05, max: 0.95, step: 0.01 },
  numeroAgentes: { min: 1, max: 8, step: 1 },
  radioPatrulla: { min: 4, max: 60, step: 1 },
  rangoVision: { min: 1, max: 20, step: 1 },
  velocidadJugadorCeldasPorSegundo: { min: 1, max: 10, step: 0.5 },
  velocidadNpcCeldasPorSegundo: { min: 0.2, max: 4, step: 0.1 },
  ticksPorSegundoSimulacion: { min: 1, max: 60, step: 1 },
  intervaloReplanificacionMs: { min: 100, max: 5000, step: 50 }
};

class Configuracion {
  constructor() {
    this.valores = { ...VALORES_PREDETERMINADOS };
    this.observadores = new Set();
  }

  obtener(clave) {
    return this.valores[clave];
  }

  obtenerTodo() {
    return { ...this.valores };
  }

  establecer(clave, valor) {
    if (!(clave in this.valores)) return;
    const valorAnterior = this.valores[clave];
    this.valores[clave] = valor;
    this.emitirCambio(clave, valor, valorAnterior);
  }

  establecerMuchos(nuevoEstado) {
    for (const [clave, valor] of Object.entries(nuevoEstado)) {
      if (clave in this.valores) this.valores[clave] = valor;
    }
    this.emitirCambio("lote", this.obtenerTodo(), null);
  }

  reiniciar() {
    this.valores = { ...VALORES_PREDETERMINADOS };
    this.emitirCambio("reinicio", this.obtenerTodo(), null);
  }

  alCambiar(observador) {
    this.observadores.add(observador);
    return () => this.observadores.delete(observador);
  }

  emitirCambio(clave, valor, valorAnterior) {
    for (const observador of this.observadores) {
      observador({ clave, valor, valorAnterior, estado: this.obtenerTodo() });
    }
  }
}

export const configuracion = new Configuracion();
