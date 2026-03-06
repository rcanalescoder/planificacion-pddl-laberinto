import { LIMITES_CONFIGURACION } from '../juego/configuracion.js';

function crearControlNumerico({ etiqueta, clave, valor, minimo, maximo, paso, onCambiar }) {
  const fila = document.createElement('label');
  fila.className = 'fila-control';

  const texto = document.createElement('span');
  texto.textContent = etiqueta;

  const input = document.createElement('input');
  input.type = 'number';
  input.min = String(minimo);
  input.max = String(maximo);
  input.step = String(paso);
  input.value = String(valor);

  input.addEventListener('change', () => {
    const numerico = Number(input.value);
    onCambiar(clave, numerico);
  });

  fila.append(texto, input);
  return fila;
}

function crearControlRango({ etiqueta, clave, valor, minimo, maximo, paso, onCambiar }) {
  const fila = document.createElement('label');
  fila.className = 'fila-control fila-control--rango';

  const texto = document.createElement('span');
  texto.textContent = `${etiqueta}: ${valor}`;

  const input = document.createElement('input');
  input.type = 'range';
  input.min = String(minimo);
  input.max = String(maximo);
  input.step = String(paso);
  input.value = String(valor);

  input.addEventListener('input', () => {
    const numerico = Number(input.value);
    texto.textContent = `${etiqueta}: ${numerico}`;
    onCambiar(clave, numerico);
  });

  fila.append(texto, input);
  return fila;
}

function crearBoton(texto, onClick) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.textContent = texto;
  boton.addEventListener('click', onClick);
  return boton;
}

export function crearUiCabecera(contenedorPadre, configuracion, acciones) {
  const cabecera = document.createElement('section');
  cabecera.className = 'cabecera-configuracion';

  const estado = configuracion.obtenerTodo();
  const controles = document.createElement('div');
  controles.className = 'rejilla-controles';

  const agregarNumerico = (clave, etiqueta) => {
    const limites = LIMITES_CONFIGURACION[clave];
    controles.append(
      crearControlNumerico({
        etiqueta,
        clave,
        valor: estado[clave],
        minimo: limites.min,
        maximo: limites.max,
        paso: limites.step,
        onCambiar: acciones.onCambiarConfiguracion
      })
    );
  };

  const agregarRango = (clave, etiqueta) => {
    const limites = LIMITES_CONFIGURACION[clave];
    controles.append(
      crearControlRango({
        etiqueta,
        clave,
        valor: estado[clave],
        minimo: limites.min,
        maximo: limites.max,
        paso: limites.step,
        onCambiar: acciones.onCambiarConfiguracion
      })
    );
  };

  agregarNumerico('tamanoCuadricula', 'tamanoCuadricula');
  agregarNumerico('anchoPasillo', 'anchoPasillo');
  agregarRango('densidadLaberinto', 'densidadLaberinto');
  agregarNumerico('numeroAgentes', 'numeroAgentes');
  agregarNumerico('radioPatrulla', 'radioPatrulla');
  agregarNumerico('rangoVision', 'rangoVision');
  agregarNumerico('velocidadJugadorCeldasPorSegundo', 'velocidadJugadorCeldasPorSegundo');
  agregarNumerico('velocidadNpcCeldasPorSegundo', 'velocidadNpcCeldasPorSegundo');
  agregarNumerico('ticksPorSegundoSimulacion', 'ticksPorSegundoSimulacion');
  agregarNumerico('intervaloReplanificacionMs', 'intervaloReplanificacionMs');

  const barraBotones = document.createElement('div');
  barraBotones.className = 'barra-botones';
  barraBotones.append(
    crearBoton('Regenerar laberinto', acciones.onRegenerarLaberinto),
    crearBoton('Reiniciar', acciones.onReiniciar),
    crearBoton('Forzar replanificacion', acciones.onForzarReplanificacion),
    crearBoton('Mostrar/Ocultar debug', acciones.onToggleDebug),
    crearBoton('Avanzar 1 tick', acciones.onAvanzarTick)
  );

  cabecera.append(controles, barraBotones);
  contenedorPadre.append(cabecera);
}
