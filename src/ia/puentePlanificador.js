import { obtenerDominioPddl } from './pddl/dominio.pddl.js';
import { coordenadasDesdeNombreCelda } from './pddl/nombresPddl.js';
import { generarProblemaPddlParaNpc } from './pddl/generadorProblema.js';

let moduloStrips = null;

async function cargarStripsSiHaceFalta() {
  // Carga diferida para no bloquear arranque de UI y permitir fallback controlado.
  if (moduloStrips) return moduloStrips;
  try {
    moduloStrips = await import('strips');
  } catch {
    moduloStrips = null;
  }
  return moduloStrips;
}

function extraerPlanDesdeResultadoBruto(resultado) {
  if (!resultado) return null;
  if (Array.isArray(resultado)) return resultado;
  if (Array.isArray(resultado.plan)) return resultado.plan;
  if (Array.isArray(resultado.actions)) return resultado.actions;
  return null;
}

function normalizarAccion(accion) {
  if (typeof accion === 'string') {
    const limpia = accion.replace(/[()]/g, ' ').trim();
    const partes = limpia.split(/\s+/);
    if (partes[0] !== 'mover') return null;
    const hasta = coordenadasDesdeNombreCelda(partes[3]);
    const desde = coordenadasDesdeNombreCelda(partes[2]);
    if (!hasta || !desde) return null;
    return { tipo: 'mover', agente: partes[1], desde, hasta, texto: `(${partes.join(' ')})` };
  }

  if (accion && typeof accion === 'object') {
    const nombre = accion.name ?? accion.action ?? accion.tipo;
    const parametros = accion.parameters ?? accion.params ?? accion.argumentos ?? [];
    const lista = Array.isArray(parametros) ? parametros : String(parametros).split(/\s+/);
    if (nombre !== 'mover' || lista.length < 3) return null;
    const desde = coordenadasDesdeNombreCelda(lista[1]);
    const hasta = coordenadasDesdeNombreCelda(lista[2]);
    if (!desde || !hasta) return null;
    return {
      tipo: 'mover',
      agente: lista[0],
      desde,
      hasta,
      texto: `(mover ${lista.join(' ')})`
    };
  }

  return null;
}

function construirPlanTexto(planNormalizado) {
  if (!planNormalizado || planNormalizado.length === 0) return 'Sin acciones';
  return planNormalizado.map((accion, indice) => `${indice + 1}. ${accion.texto}`).join('\n');
}

function planificarFallbackBasico(problemPddl, logger) {
  // Fallback didactico: reconstruye un grafo desde hechos de adyacencia y aplica BFS.
  // No reemplaza a STRIPS real, pero evita que la demo quede vacia si falla la integracion.
  const adyacencias = new Map();
  const regexAdyacencia = /\(adyacente\s+(c_\d+_\d+)\s+(c_\d+_\d+)\)/g;
  const regexInicial = /\(esta_en\s+(\w+)\s+(c_\d+_\d+)\)/;
  const regexObjetivo = /\(:goal\s*\(esta_en\s+(\w+)\s+(c_\d+_\d+)\)\s*\)/m;

  let m;
  while ((m = regexAdyacencia.exec(problemPddl)) !== null) {
    if (!adyacencias.has(m[1])) adyacencias.set(m[1], []);
    adyacencias.get(m[1]).push(m[2]);
  }

  const inicioCoincidencia = problemPddl.match(regexInicial);
  const metaCoincidencia = problemPddl.match(regexObjetivo);
  if (!inicioCoincidencia || !metaCoincidencia) return null;

  const agente = inicioCoincidencia[1];
  const inicio = inicioCoincidencia[2];
  const meta = metaCoincidencia[2];

  const cola = [inicio];
  const anterior = new Map([[inicio, null]]);
  while (cola.length > 0) {
    const actual = cola.shift();
    if (actual === meta) break;
    for (const vecino of adyacencias.get(actual) ?? []) {
      if (anterior.has(vecino)) continue;
      anterior.set(vecino, actual);
      cola.push(vecino);
    }
  }

  if (!anterior.has(meta)) return null;

  const ruta = [];
  let cursor = meta;
  while (cursor !== null) {
    ruta.push(cursor);
    cursor = anterior.get(cursor) ?? null;
  }
  ruta.reverse();

  const acciones = [];
  for (let i = 0; i < ruta.length - 1; i += 1) {
    acciones.push(`(mover ${agente} ${ruta[i]} ${ruta[i + 1]})`);
  }

  logger?.('[PLAN] Fallback BFS local aplicado para mantener la demo funcional.');
  return acciones;
}

export async function planificarConStrips(domainPddl, problemPddl, logger) {
  const inicio = performance.now();
  const strips = await cargarStripsSiHaceFalta();

  let planBruto = null;
  if (strips) {
    try {
      // Se prueban varias formas de API para robustez ante versiones distintas del paquete.
      if (typeof strips.plan === 'function') {
        planBruto = await strips.plan(domainPddl, problemPddl);
      } else if (strips.default && typeof strips.default.plan === 'function') {
        planBruto = await strips.default.plan(domainPddl, problemPddl);
      } else if (typeof strips.default === 'function') {
        planBruto = await strips.default(domainPddl, problemPddl);
      }
    } catch (error) {
      logger?.(`[PLAN] Error al usar strips: ${error.message}`);
    }
  } else {
    logger?.('[PLAN] Libreria strips no disponible en runtime; se usa fallback.');
  }

  const planLista = extraerPlanDesdeResultadoBruto(planBruto) ?? planificarFallbackBasico(problemPddl, logger);
  const planNormalizado = (planLista ?? []).map(normalizarAccion).filter(Boolean);
  const duracionMs = performance.now() - inicio;

  logger?.(`[PLAN] Planificacion completada en ${duracionMs.toFixed(2)}ms con ${planNormalizado.length} acciones.`);

  if (planNormalizado.length === 0) return null;
  return {
    acciones: planNormalizado,
    texto: construirPlanTexto(planNormalizado)
  };
}

export class PuentePlanificador {
  constructor({ logger }) {
    this.logger = logger;
    this.domainPddlCache = obtenerDominioPddl();
  }

  obtenerDominio() {
    return this.domainPddlCache;
  }

  async replanificarNpc(npc, cuadricula) {
    // Esta funcion une mundo concreto (rejilla) con representacion simbolica PDDL.
    const { problemPddl, objetivo, estadisticas } = generarProblemaPddlParaNpc({
      idAgente: npc.id,
      cuadricula,
      origenPatrulla: npc.origen,
      posicionActual: { x: npc.x, y: npc.y },
      radioPatrulla: npc.radioPatrulla,
      objetivoForzado: npc.objetivoActual
    });

    this.logger?.(
      `[PDDL] Problema generado: objetos=${estadisticas.cantidadObjetosCasilla}, hechos=${estadisticas.cantidadHechos}, adyacencias=${estadisticas.cantidadHechosAdyacencia}`
    );

    npc.ultimoProblemaPddl = problemPddl;
    npc.establecerObjetivo(objetivo);

    const plan = await planificarConStrips(this.domainPddlCache, problemPddl, this.logger);
    if (!plan) {
      this.logger?.(`[PLAN] Sin plan para ${npc.id}. Se intentara con otro objetivo en siguiente replanificacion.`);
      npc.establecerObjetivo(null);
      npc.establecerPlan([], 'Sin plan');
      return { problemPddl, planTexto: 'Sin plan', acciones: [] };
    }

    npc.establecerPlan(plan.acciones, plan.texto);
    return { problemPddl, planTexto: plan.texto, acciones: plan.acciones };
  }
}
