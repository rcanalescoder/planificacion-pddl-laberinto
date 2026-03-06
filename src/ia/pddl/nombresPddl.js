export function nombreCeldaPddl(x, y) {
  return `c_${x}_${y}`;
}

export function coordenadasDesdeNombreCelda(nombre) {
  const coincidencia = /^c_(\d+)_(\d+)$/.exec(nombre);
  if (!coincidencia) return null;
  return { x: Number(coincidencia[1]), y: Number(coincidencia[2]) };
}
