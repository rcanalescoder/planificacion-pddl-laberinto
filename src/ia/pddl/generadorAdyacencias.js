import { nombreCeldaPddl } from './nombresPddl.js';

export function generarHechosAdyacencia(cuadricula, conjuntoNombresEnRecorte) {
  const hechos = [];
  const celdas = [...conjuntoNombresEnRecorte].map((nombre) => {
    const [x, y] = nombre.replace('c_', '').split('_').map(Number);
    return { x, y };
  });

  for (const celda of celdas) {
    const nombreDesde = nombreCeldaPddl(celda.x, celda.y);
    const vecinos = [
      { x: celda.x + 1, y: celda.y },
      { x: celda.x - 1, y: celda.y },
      { x: celda.x, y: celda.y + 1 },
      { x: celda.x, y: celda.y - 1 }
    ];

    for (const vecino of vecinos) {
      if (!cuadricula.esWalkable(vecino.x, vecino.y)) continue;
      const nombreHasta = nombreCeldaPddl(vecino.x, vecino.y);
      if (!conjuntoNombresEnRecorte.has(nombreHasta)) continue;
      hechos.push(`(adyacente ${nombreDesde} ${nombreHasta})`);
    }
  }

  return hechos;
}
