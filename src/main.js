import './estilos.css';
import { crearUiCabecera } from './interfaz/uiCabecera.js';
import { crearUiPddlVisor } from './interfaz/uiPddlVisor.js';
import { crearUiLogs } from './interfaz/uiLogs.js';
import { BucleJuego } from './juego/bucleJuego.js';
import { configuracion } from './juego/configuracion.js';
import { generarLaberinto } from './mundo/generadorLaberinto.js';
import { Jugador } from './entidades/jugador.js';
import { Npc } from './entidades/npc.js';
import { GestorEntidades } from './entidades/gestorEntidades.js';
import { PuentePlanificador } from './ia/puentePlanificador.js';

const raiz = document.querySelector('#app');
const contenedorMapa = document.createElement('section');
contenedorMapa.className = 'panel-mapa';
const canvas = document.createElement('canvas');
canvas.className = 'canvas-mundo';
contenedorMapa.append(canvas);

const panelInferior = document.createElement('section');
panelInferior.className = 'panel-inferior';

const uiPddl = crearUiPddlVisor(panelInferior);
const uiLogs = crearUiLogs(panelInferior);

const log = (mensaje) => uiLogs.agregar(mensaje);
const puentePlanificador = new PuentePlanificador({ logger: log });
uiPddl.actualizarDominio(puentePlanificador.obtenerDominio());

const gestorEntidades = new GestorEntidades();
const teclas = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };
let mundo = null;
let ultimoAnchoCanvas = 0;
let ultimoAltoCanvas = 0;

function elegirDireccionJugador() {
  if (teclas.ArrowUp) return { dx: 0, dy: -1 };
  if (teclas.ArrowDown) return { dx: 0, dy: 1 };
  if (teclas.ArrowLeft) return { dx: -1, dy: 0 };
  if (teclas.ArrowRight) return { dx: 1, dy: 0 };
  return { dx: 0, dy: 0 };
}

function crearNpcs(cantidad, origenJugador) {
  const npcs = [];
  for (let i = 0; i < cantidad; i += 1) {
    const celda = mundo.buscarCeldaWalkableAleatoria();
    npcs.push(
      new Npc({
        id: `npc${i + 1}`,
        x: celda.x,
        y: celda.y,
        radioPatrulla: configuracion.obtener('radioPatrulla'),
        velocidadCeldasPorSegundo: configuracion.obtener('velocidadNpcCeldasPorSegundo'),
        intervaloReplanificacionMs: configuracion.obtener('intervaloReplanificacionMs'),
        logger: log
      })
    );
  }

  if (npcs.length > 0 && npcs[0].x === origenJugador.x && npcs[0].y === origenJugador.y) {
    const alternativa = mundo.buscarCeldaWalkableAleatoria();
    npcs[0].x = alternativa.x;
    npcs[0].y = alternativa.y;
    npcs[0].origen = { ...alternativa };
  }

  return npcs;
}

function reiniciarMundo() {
  // Cada regeneracion de mundo invalida planes anteriores, por eso se reconstruyen NPCs.
  const estado = configuracion.obtenerTodo();
  mundo = generarLaberinto({ ...estado, logger: log });

  const posicionInicialJugador = mundo.buscarCeldaWalkableAleatoria();
  const jugador = new Jugador({
    x: posicionInicialJugador.x,
    y: posicionInicialJugador.y,
    velocidadCeldasPorSegundo: estado.velocidadJugadorCeldasPorSegundo
  });

  gestorEntidades.establecerJugador(jugador);
  gestorEntidades.establecerNpcs(crearNpcs(estado.numeroAgentes, posicionInicialJugador));

  log('[MUNDO] Estado reiniciado. Jugador y NPCs reposicionados.');
}

async function replanificarTodos() {
  // Replanificacion explicita para todos los agentes, usada en reinicios y boton manual.
  for (const npc of gestorEntidades.npcs) {
    const resultado = await puentePlanificador.replanificarNpc(npc, mundo);
    npc.marcarReplanificacion(performance.now());

    if (npc.id === 'npc1') {
      uiPddl.actualizarProblema(resultado.problemPddl);
      uiPddl.actualizarPlan(resultado.planTexto);
    }
  }
}

function actualizarEntidades(deltaSegundos, ahoraMs) {
  // Actualizacion jugador: lectura de input discreto + velocidad configurable.
  const jugador = gestorEntidades.jugador;
  const direccion = elegirDireccionJugador();
  jugador.establecerDireccion(direccion.dx, direccion.dy);
  jugador.establecerVelocidad(configuracion.obtener('velocidadJugadorCeldasPorSegundo'));
  jugador.actualizar(deltaSegundos, mundo);

  const promesas = [];
  for (const npc of gestorEntidades.npcs) {
    // Los parametros se vuelcan en runtime para que cambios de UI apliquen sin recarga.
    npc.actualizarConfiguracion({
      radioPatrulla: configuracion.obtener('radioPatrulla'),
      velocidadCeldasPorSegundo: configuracion.obtener('velocidadNpcCeldasPorSegundo'),
      intervaloReplanificacionMs: configuracion.obtener('intervaloReplanificacionMs')
    });

    if (npc.necesitaReplanificar(ahoraMs)) {
      promesas.push(
        puentePlanificador.replanificarNpc(npc, mundo).then((resultado) => {
          npc.marcarReplanificacion(ahoraMs);
          if (npc.id === 'npc1') {
            uiPddl.actualizarProblema(resultado.problemPddl);
            uiPddl.actualizarPlan(resultado.planTexto);
          }
        })
      );
    }

    npc.ejecutarPasoPlan(deltaSegundos, mundo);
  }

  if (promesas.length > 0) {
    // Se evita bloquear el tick de simulacion por latencia de planificacion.
    Promise.allSettled(promesas).then(() => undefined);
  }
}

function dibujarMundo() {
  if (!mundo) return;
  const ctx = canvas.getContext('2d');
  const ancho = canvas.clientWidth;
  const alto = canvas.clientHeight;

  if (ancho !== ultimoAnchoCanvas || alto !== ultimoAltoCanvas) {
    canvas.width = ancho;
    canvas.height = alto;
    ultimoAnchoCanvas = ancho;
    ultimoAltoCanvas = alto;
  }

  const tamCelda = Math.min(canvas.width / mundo.tamano, canvas.height / mundo.tamano);
  const offsetX = (canvas.width - tamCelda * mundo.tamano) / 2;
  const offsetY = (canvas.height - tamCelda * mundo.tamano) / 2;

  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < mundo.tamano; y += 1) {
    for (let x = 0; x < mundo.tamano; x += 1) {
      ctx.fillStyle = mundo.esWalkable(x, y) ? '#f8fbff' : '#1f2933';
      ctx.fillRect(offsetX + x * tamCelda, offsetY + y * tamCelda, tamCelda, tamCelda);
    }
  }

  const jugador = gestorEntidades.jugador;
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(offsetX + jugador.x * tamCelda, offsetY + jugador.y * tamCelda, tamCelda, tamCelda);

  for (const npc of gestorEntidades.npcs) {
    if (configuracion.obtener('mostrarDebug')) {
      ctx.strokeStyle = 'rgba(147, 51, 234, 0.4)';
      ctx.lineWidth = 1;
      const radio = npc.radioPatrulla * tamCelda;
      ctx.beginPath();
      ctx.arc(offsetX + (npc.origen.x + 0.5) * tamCelda, offsetY + (npc.origen.y + 0.5) * tamCelda, radio, 0, Math.PI * 2);
      ctx.stroke();

      if (npc.planActual.length > 0) {
        ctx.strokeStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(offsetX + (npc.x + 0.5) * tamCelda, offsetY + (npc.y + 0.5) * tamCelda);
        for (const accion of npc.planActual) {
          ctx.lineTo(offsetX + (accion.hasta.x + 0.5) * tamCelda, offsetY + (accion.hasta.y + 0.5) * tamCelda);
        }
        ctx.stroke();
      }
    }

    if (npc.objetivoActual) {
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(
        offsetX + npc.objetivoActual.x * tamCelda + tamCelda * 0.25,
        offsetY + npc.objetivoActual.y * tamCelda + tamCelda * 0.25,
        tamCelda * 0.5,
        tamCelda * 0.5
      );
    }

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(offsetX + npc.x * tamCelda, offsetY + npc.y * tamCelda, tamCelda, tamCelda);
  }
}

const bucleJuego = new BucleJuego({
  ticksPorSegundo: configuracion.obtener('ticksPorSegundoSimulacion'),
  onTick: actualizarEntidades,
  onRender: dibujarMundo
});

// La cabecera se crea primero para mantener la estructura visual solicitada:
// 1) configuracion, 2) mapa, 3) panel PDDL/logs.
crearUiCabecera(raiz, configuracion, {
  onCambiarConfiguracion: (clave, valor) => {
    configuracion.establecer(clave, valor);
    log(`[UI] Cambio de configuracion: ${clave}=${valor}`);

    if (clave === 'ticksPorSegundoSimulacion') {
      bucleJuego.establecerTicksPorSegundo(valor);
    }

    if (['tamanoCuadricula', 'anchoPasillo', 'densidadLaberinto', 'numeroAgentes'].includes(clave)) {
      reiniciarMundo();
      replanificarTodos();
    }
  },
  onRegenerarLaberinto: () => {
    reiniciarMundo();
    replanificarTodos();
  },
  onReiniciar: () => {
    configuracion.reiniciar();
    uiLogs.limpiar();
    reiniciarMundo();
    replanificarTodos();
  },
  onForzarReplanificacion: () => {
    log('[UI] Replanificacion forzada por usuario.');
    replanificarTodos();
  },
  onToggleDebug: () => {
    const nuevoValor = !configuracion.obtener('mostrarDebug');
    configuracion.establecer('mostrarDebug', nuevoValor);
    uiLogs.mostrar(nuevoValor);
  },
  onAvanzarTick: () => {
    bucleJuego.avanzarUnTick();
  }
});
raiz.append(contenedorMapa, panelInferior);

window.addEventListener('keydown', (evento) => {
  if (evento.key in teclas) {
    teclas[evento.key] = true;
    evento.preventDefault();
  }
  if (evento.key.toLowerCase() === 'p') {
    const nuevo = !configuracion.obtener('modoPasoAPaso');
    configuracion.establecer('modoPasoAPaso', nuevo);
    bucleJuego.establecerModoPasoAPaso(nuevo);
    log(`[UI] Modo paso a paso: ${nuevo ? 'activado' : 'desactivado'}`);
  }
});

window.addEventListener('keyup', (evento) => {
  if (evento.key in teclas) {
    teclas[evento.key] = false;
    evento.preventDefault();
  }
});

reiniciarMundo();
replanificarTodos();
bucleJuego.iniciar();
