export function crearUiPddlVisor(contenedorPadre) {
  const panel = document.createElement('section');
  panel.className = 'panel-pddl';

  const crearBloque = (titulo) => {
    const bloque = document.createElement('article');
    bloque.className = 'panel-pddl__bloque';

    const etiqueta = document.createElement('h3');
    etiqueta.textContent = titulo;

    const area = document.createElement('textarea');
    area.readOnly = true;
    area.className = 'panel-pddl__texto';

    bloque.append(etiqueta, area);
    panel.append(bloque);
    return area;
  };

  const areaDominio = crearBloque('domain.pddl');
  const areaProblema = crearBloque('problem.pddl');
  const areaPlan = crearBloque('plan');

  contenedorPadre.append(panel);

  return {
    actualizarDominio(texto) {
      areaDominio.value = texto;
    },
    actualizarProblema(texto) {
      areaProblema.value = texto;
    },
    actualizarPlan(texto) {
      areaPlan.value = texto;
    }
  };
}
