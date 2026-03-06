import { Cuadricula } from './cuadricula.js';

function crearMatrizFalsa(tamano) {
  return Array.from({ length: tamano }, () => Array.from({ length: tamano }, () => false));
}

function barajar(lista) {
  for (let i = lista.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

function expandirPasillos(base, anchoPasillo) {
  const tamano = base.length;
  if (anchoPasillo <= 1) return base;
  const radio = Math.floor(anchoPasillo / 2);
  const salida = crearMatrizFalsa(tamano);

  for (let y = 0; y < tamano; y += 1) {
    for (let x = 0; x < tamano; x += 1) {
      if (!base[y][x]) continue;
      for (let dy = -radio; dy <= radio; dy += 1) {
        for (let dx = -radio; dx <= radio; dx += 1) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx > 0 && ny > 0 && nx < tamano - 1 && ny < tamano - 1) {
            salida[ny][nx] = true;
          }
        }
      }
    }
  }

  return salida;
}

function adelgazarSegunDensidad(matriz, densidadLaberinto) {
  const tamano = matriz.length;
  const probabilidadBloqueo = Math.max(0, Math.min(0.8, densidadLaberinto));

  for (let y = 1; y < tamano - 1; y += 1) {
    for (let x = 1; x < tamano - 1; x += 1) {
      if (!matriz[y][x]) continue;
      if (Math.random() < probabilidadBloqueo * 0.2) {
        matriz[y][x] = false;
      }
    }
  }
}

export function generarLaberinto({ tamanoCuadricula, anchoPasillo, densidadLaberinto, logger }) {
  // Se fuerza tamano impar para que el algoritmo de carving por saltos de 2 funcione estable.
  const tamanoImpar = tamanoCuadricula % 2 === 0 ? tamanoCuadricula - 1 : tamanoCuadricula;
  const tamano = Math.max(25, tamanoImpar);
  const base = crearMatrizFalsa(tamano);

  const pila = [{ x: 1, y: 1 }];
  base[1][1] = true;

  while (pila.length > 0) {
    // DFS iterativo: genera pasillos conectados y evita islas cerradas en la mayoria de casos.
    const actual = pila[pila.length - 1];
    const direcciones = barajar([
      { dx: 2, dy: 0 },
      { dx: -2, dy: 0 },
      { dx: 0, dy: 2 },
      { dx: 0, dy: -2 }
    ]);

    let avanzo = false;
    for (const direccion of direcciones) {
      const nx = actual.x + direccion.dx;
      const ny = actual.y + direccion.dy;
      if (nx <= 0 || ny <= 0 || nx >= tamano - 1 || ny >= tamano - 1) continue;
      if (base[ny][nx]) continue;

      base[actual.y + direccion.dy / 2][actual.x + direccion.dx / 2] = true;
      base[ny][nx] = true;
      pila.push({ x: nx, y: ny });
      avanzo = true;
      break;
    }

    if (!avanzo) pila.pop();
  }

  const expandido = expandirPasillos(base, anchoPasillo);
  adelgazarSegunDensidad(expandido, densidadLaberinto);

  const cuadricula = new Cuadricula(tamano);
  for (let y = 0; y < tamano; y += 1) {
    for (let x = 0; x < tamano; x += 1) {
      cuadricula.establecerWalkable(x, y, expandido[y][x]);
    }
  }

  logger?.(`[MUNDO] Laberinto generado: tamano=${tamano}, anchoPasillo=${anchoPasillo}, densidad=${densidadLaberinto.toFixed(2)}`);
  return cuadricula;
}
