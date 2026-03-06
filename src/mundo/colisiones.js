export function puedeMoverA(cuadricula, x, y) {
  return cuadricula.esWalkable(x, y);
}

export function limitarCoordenada(coordenada, maximo) {
  return Math.max(0, Math.min(maximo - 1, coordenada));
}
