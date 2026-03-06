import { obtenerVecinosCuatroDirecciones } from './vecinos.js';

export class Cuadricula {
  constructor(tamano) {
    this.tamano = tamano;
    this.celdas = Array.from({ length: tamano }, () => Array.from({ length: tamano }, () => false));
  }

  estaDentro(x, y) {
    return x >= 0 && y >= 0 && x < this.tamano && y < this.tamano;
  }

  esWalkable(x, y) {
    if (!this.estaDentro(x, y)) return false;
    return this.celdas[y][x] === true;
  }

  establecerWalkable(x, y, walkable) {
    if (!this.estaDentro(x, y)) return;
    this.celdas[y][x] = Boolean(walkable);
  }

  obtenerVecinosWalkable(x, y) {
    return obtenerVecinosCuatroDirecciones(x, y).filter((v) => this.esWalkable(v.x, v.y));
  }

  obtenerCeldasWalkable() {
    const resultado = [];
    for (let y = 0; y < this.tamano; y += 1) {
      for (let x = 0; x < this.tamano; x += 1) {
        if (this.esWalkable(x, y)) resultado.push({ x, y });
      }
    }
    return resultado;
  }

  buscarCeldaWalkableAleatoria() {
    const candidatas = this.obtenerCeldasWalkable();
    if (candidatas.length === 0) return { x: 1, y: 1 };
    return candidatas[Math.floor(Math.random() * candidatas.length)];
  }
}
