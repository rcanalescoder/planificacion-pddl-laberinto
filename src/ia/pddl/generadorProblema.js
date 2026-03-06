import { distanciaManhattan } from '../../mundo/distancia.js';
import { generarHechosAdyacencia } from './generadorAdyacencias.js';
import { generarHechosEstadoBase } from './codificadorEstado.js';
import { nombreCeldaPddl } from './nombresPddl.js';

function obtenerRecorteWalkable(cuadricula, origen, radioPatrulla) {
  const celdas = [];
  for (let y = 0; y < cuadricula.tamano; y += 1) {
    for (let x = 0; x < cuadricula.tamano; x += 1) {
      if (!cuadricula.esWalkable(x, y)) continue;
      if (distanciaManhattan(origen, { x, y }) <= radioPatrulla) {
        celdas.push({ x, y });
      }
    }
  }
  return celdas;
}

function elegirObjetivoPatrulla(origen, celdasRecorte) {
  const candidatas = celdasRecorte.filter((celda) => celda.x !== origen.x || celda.y !== origen.y);
  if (candidatas.length === 0) return { ...origen };
  return candidatas[Math.floor(Math.random() * candidatas.length)];
}

export function generarProblemaPddlParaNpc({ idAgente, cuadricula, origenPatrulla, posicionActual, radioPatrulla, objetivoForzado = null }) {
  const celdasRecorte = obtenerRecorteWalkable(cuadricula, origenPatrulla, radioPatrulla);
  const conjuntoNombresEnRecorte = new Set(celdasRecorte.map((c) => nombreCeldaPddl(c.x, c.y)));

  const objetivo = objetivoForzado ?? elegirObjetivoPatrulla(origenPatrulla, celdasRecorte);
  const nombreObjetivo = nombreCeldaPddl(objetivo.x, objetivo.y);

  const objetos = [`${idAgente} - agente`, `${[...conjuntoNombresEnRecorte].join(' ')} - casilla`];

  const hechosEstado = generarHechosEstadoBase({
    idAgente,
    posicionAgente: posicionActual,
    celdasRecorte
  });
  const hechosAdyacencia = generarHechosAdyacencia(cuadricula, conjuntoNombresEnRecorte);
  const hechos = [...hechosEstado, ...hechosAdyacencia];

  const problemPddl = `; Problema generado dinamicamente para ${idAgente}
(define (problem problema_${idAgente})
  (:domain laberinto_patrulla)
  (:objects
    ${objetos.join('\n    ')}
  )
  (:init
    ${hechos.join('\n    ')}
  )
  (:goal
    (esta_en ${idAgente} ${nombreObjetivo})
  )
)`;

  return {
    problemPddl,
    objetivo,
    estadisticas: {
      cantidadObjetosCasilla: conjuntoNombresEnRecorte.size,
      cantidadHechos: hechos.length,
      cantidadHechosAdyacencia: hechosAdyacencia.length,
      cantidadHechosEstado: hechosEstado.length
    }
  };
}
