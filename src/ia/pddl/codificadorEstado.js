import { nombreCeldaPddl } from './nombresPddl.js';

export function generarHechosEstadoBase({ idAgente, posicionAgente, celdasRecorte }) {
  const hechos = [];
  const nombrePosicion = nombreCeldaPddl(posicionAgente.x, posicionAgente.y);

  hechos.push(`(esta_en ${idAgente} ${nombrePosicion})`);

  for (const celda of celdasRecorte) {
    const nombre = nombreCeldaPddl(celda.x, celda.y);
    hechos.push(`(permitida ${idAgente} ${nombre})`);
    if (nombre !== nombrePosicion) {
      hechos.push(`(libre ${nombre})`);
    }
  }

  return hechos;
}
