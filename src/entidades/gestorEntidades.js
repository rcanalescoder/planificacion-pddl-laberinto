export class GestorEntidades {
  constructor() {
    this.jugador = null;
    this.npcs = [];
  }

  establecerJugador(jugador) {
    this.jugador = jugador;
  }

  establecerNpcs(npcs) {
    this.npcs = npcs;
  }

  obtenerTodos() {
    return [this.jugador, ...this.npcs].filter(Boolean);
  }
}
