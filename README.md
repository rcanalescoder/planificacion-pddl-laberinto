# planificacion-pddl-laberinto

> **💡 Post de referencia y aprendizaje paso a paso:**
> Antes de explorar el código, te recomendamos leer el artículo explicativo:
> [Controlar Agentes/NPCs con STRIPS y PDDL – Roberto Canales Mora](https://www.linkedin.com/pulse/controlar-agentesnpcs-con-strips-y-pddl-roberto-canales-mora-y8nie)

Demo web didáctica en JavaScript (Vite + Canvas 2D) enfocada en mostrar la integración entre un mundo en cuadrícula interactivo y la **planificación automática** de acciones utilizando el modelo lógico **STRIPS / PDDL**.

En lugar de programar la lógica imperativa paso a paso del comportamiento de los NPC (por ejemplo, "si el NPC está aquí, muévete allí"), utilizamos un enfoque **declarativo**. Describimos el mundo mediante un **Dominio** (qué cosas existen, qué hechos se pueden afirmar, qué acciones cambian esos hechos como `mover` o `neutralizar`) y un **Problema** dinámico (la situación inicial y el objetivo a alcanzar). Finalmente, un planificador encuentra por nosotros la secuencia de comportamientos lógicos válidos.

## Cómo ejecutar

1. Instalar Node.js 18+ y npm.
2. Ejecutar los siguientes comandos en la terminal:

```bash
npm install
npm run dev
```

3. Abrir la URL local que muestre Vite (normalmente `http://localhost:5173`).

## Flujo: mundo -> PDDL -> plan -> ejecución

El comportamiento inteligente emerge de la continua coordinación entre la simulación en canvas y nuestro sistema experto de reglas declarativas:

1. El juego genera un laberinto navegable (`walkable`) en una cuadrícula.
2. Cada NPC captura automáticamente un recorte local de adyacencias libres basado en su radio de patrulla; de esta manera, limitamos la carga para no mandarle al motor reglas geométricas irrelevantes al planificador.
3. Se construye el `domain.pddl` (fijo, que define predicados de estado y acciones) y un `problem.pddl` en memoria rápida (dinámico en instanciación por NPC).
4. El sistema base de `puentePlanificador` llama eficientemente a la librería `strips` para encontrar todos los nodos intermedios hacia la posición final.
5. El plan devuelto de acciones lógicas, en este caso predicados instanciados del tipo de acción `mover`, se traduce a coordenadas en animación, que se inyectan paso a paso en el render de cada NPC.
6. El NPC, una vez alcanzado el objetivo actual en el plano declarativo y completada la ejecución visual, formula un nuevo estado y procede a volver a replanificar.

## Parámetros ajustables

En la cabecera dinámica de la simulación de la página puedes ajustar estos valores para entender los límites del entorno:

- `tamanoCuadricula` (Dimensión del laberinto).
- `anchoPasillo`
- `densidadLaberinto`
- `numeroAgentes` (Actores STRIPS independientes).
- `radioPatrulla` (Ventanas locales que alimentan a los predicados declarables como espacio `libre`).
- `rangoVision` (Reservado para fase 2: integraciones semánticas que involucren un alcance reactivo).
- `velocidadJugadorCeldasPorSegundo`
- `velocidadNpcCeldasPorSegundo`
- `ticksPorSegundoSimulacion` (Ritmo de ticks en el canvas temporal de animación).
- `intervaloReplanificacionMs`

También dispones de botones auxiliares para regenerar la distribución de pasillos, reiniciar iteraciones, forzar replanificación central, mostrar u ocultar la telemetría PDDL de debug, y poder iterar todo artificialmente avanzando sólo *1 tick* por clic.

## Controles en simulador

- **Flechas**: mover al jugador interactivo por control manual.
- **Teclado `P`**: activar/desactivar modo de seguimiento paso a paso.
- **Botón `Avanzar 1 tick`**: enrutador manual que congela la animación natural y sólo avanza cuando el modo paso a paso está puesto.

## Estructura principal de carpetas

```text
/src/
  main.js       # Bucle de arranque
  estilos.css
  /interfaz/    # DOM y componentes visuales en HTML
  /juego/       # Integrador general que aglutina el ciclo y gestión
  /mundo/       # Entidad estática: Casillas transitables, laberinto generado
  /entidades/   # Subclases: Manejado por usuario y por motor automático NPC
  /ia/          # Puente STRIPS/PDDL, definidor de dominios y mapeadores lógico
```

## Limitaciones de fase 1 y particularidades

- El dominio formal ahora mismo concentra su núcleo de validación en la acción predictiva y aplicable `mover`.
- El NPC sigue un patrón determinista que asume un modo único de exploración tipo `patrulla`.
- El valor referenciado en `rangoVision` aún ignora la transición de captura mediante `neutralizar` (reservado para siguientes fases o experimentos del programador).
- Si la API del motor de `strips` tiene algún tipo de caída temporal debido a las llamadas subyacentes, hemos creado un fallback reactivo local bajo un algoritmo clásico (BFS en JavaScript local) para poder mantener la demostración renderizando en vivo.
