(() => {
  const FIELDS = [
    ['name', 'Nombre'], ['position', 'Puesto'], ['business', 'Unidad', true],
    ['dateTitle', 'Título de fecha'], ['date', 'Fecha'], ['employeeId', 'ID', true]
  ];
  const KEY = 'gafetes-estilos';
  const sample = createBadge({ nombre: 'Nombre Apellido Ejemplo', puesto: 'Puesto de ejemplo', unidad: 'Unidad', fecha: 46100, id: 123 });

  const panel = document.createElement('details');
  panel.className = 'editor';
  panel.innerHTML = '<summary>Personalizar gafete</summary><div class="editor-body"><div class="editor-controls"></div><div class="editor-sample"></div></div>';
  document.querySelector('.preview-section').before(panel);
  panel.querySelector('.editor-sample').appendChild(sample);
  const controls = panel.querySelector('.editor-controls');

  const style = document.createElement('style');
  document.head.appendChild(style);

  const toHex = c => '#' + c.match(/\d+/g).slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('');
  const inputs = {}, defaults = {};

  function add(key, type, value) {
    const input = document.createElement('input');
    input.type = type;
    if (type === 'number') { input.min = 12; input.max = 60; }
    input.value = defaults[key] = value;
    input.addEventListener('input', changed);
    return (inputs[key] = input);
  }

  FIELDS.forEach(([cls, label, pill]) => {
    const cs = getComputedStyle(sample.querySelector('.' + cls));
    const row = document.createElement('div');
    row.className = 'editor-row';
    row.innerHTML = '<span>' + label + '</span>';
    const group = (text, input) => { const l = document.createElement('label'); l.append(text, input); row.appendChild(l); };
    group('Texto', add(cls + '.color', 'color', toHex(cs.color)));
    group('Tamaño', add(cls + '.size', 'number', parseInt(cs.fontSize)));
    if (pill) group('Fondo', add(cls + '.bg', 'color', toHex(cs.backgroundColor)));
    controls.appendChild(row);
  });

  const font = document.createElement('select');
  ['Montserrat', 'Arial', 'Verdana', 'Georgia'].forEach(f => font.add(new Option(f, f)));
  defaults.font = 'Montserrat';
  inputs.font = font;
  font.addEventListener('change', changed);
  const fontRow = document.createElement('label');
  fontRow.append('Tipografía ', font);

  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'btn-dl btn-dl-zip';
  reset.textContent = 'Restablecer';
  reset.addEventListener('click', () => {
    for (const k in inputs) inputs[k].value = defaults[k];
    changed();
  });
  controls.append(fontRow, reset);

  // Solo se aplica lo que se haya cambiado respecto al diseño original
  function apply() {
    let css = '';
    for (const k in inputs) {
      const v = inputs[k].value;
      if (!v || v == defaults[k]) continue;
      if (k === 'font') { css += FIELDS.map(f => '.badge .' + f[0]).join(',') + '{font-family:"' + v + '",sans-serif}'; continue; }
      const [cls, prop] = k.split('.');
      css += '.badge .' + cls + '{' + { color: 'color:' + v, size: 'font-size:' + v + 'px', bg: 'background:' + v }[prop] + '}';
    }
    style.textContent = css;
  }

  function changed() {
    apply();
    const values = {};
    for (const k in inputs) values[k] = inputs[k].value;
    try { localStorage.setItem(KEY, JSON.stringify(values)); } catch (e) {}
    // Las descargas ya generadas quedaron con el diseño anterior
    if (document.getElementById('downloadBtns')) {
      document.getElementById('downloadBtns').remove();
      previewArea.querySelectorAll('.preview-action-btn.download').forEach(b => b.remove());
      document.getElementById('progressLabel').textContent = 'Cambiaste el diseño: genera de nuevo para descargar.';
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    for (const k in saved) if (inputs[k]) inputs[k].value = saved[k];
  } catch (e) {}
  apply();
})();
