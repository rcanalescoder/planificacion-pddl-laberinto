export function crearUiLogs(contenedorPadre) {
  const panel = document.createElement('section');
  panel.className = 'panel-logs';

  const cabecera = document.createElement('div');
  cabecera.className = 'panel-logs__cabecera';
  cabecera.textContent = 'Depuracion';

  const area = document.createElement('textarea');
  area.className = 'panel-logs__texto';
  area.readOnly = true;

  panel.append(cabecera, area);
  contenedorPadre.append(panel);

  const agregar = (mensaje) => {
    const marca = new Date().toLocaleTimeString();
    area.value += `[${marca}] ${mensaje}\n`;
    area.scrollTop = area.scrollHeight;
  };

  const limpiar = () => {
    area.value = '';
  };

  const mostrar = (visible) => {
    panel.style.display = visible ? 'flex' : 'none';
  };

  return { panel, agregar, limpiar, mostrar };
}
