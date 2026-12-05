(() => {
  "use strict";

  const groups = document.getElementById("range-groups");
  const status = document.getElementById("range-status");
  const figures = new Map();
  let pitchMode = "concert";
  let renderFrame = 0;
  const noteNames = ["C", "Des", "D", "Es", "E", "F", "Ges", "G", "As", "A", "B", "H"];
  const noteKeys = ["c", "db", "d", "eb", "e", "f", "gb", "g", "ab", "a", "bb", "b"];
  const svgNS = "http://www.w3.org/2000/svg";

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function validMidi(value) {
    return Number.isInteger(value) && value >= 0 && value <= 127;
  }

  function noteName(midi) {
    return `${noteNames[midi % 12]}${Math.floor(midi / 12) - 1}`;
  }

  function noteKey(midi) {
    return `${noteKeys[midi % 12]}/${Math.floor(midi / 12) - 1}`;
  }

  function octaveShift(midi, clef) {
    const VF = window.Vex.Flow;
    let shift = 0;
    let line = new VF.StaveNote({ keys: [noteKey(midi)], duration: "w", clef }).getKeyProps()[0].line;
    // Keep at most two ledger lines; shifting a pair together preserves its pitch order.
    while (line >= 8) { shift += 1; line -= 3.5; }
    while (line <= -2) { shift -= 1; line += 3.5; }
    return shift;
  }

  function ranges(detail) {
    const standard = [detail.minMidiStandard, detail.maxMidiStandard];
    const advanced = [detail.minMidiAdvanced, detail.maxMidiAdvanced];
    if (!standard.every(validMidi) || standard[0] > standard[1]) return null;
    const full = advanced.every(validMidi) && advanced[0] <= advanced[1] ? advanced : standard;
    const shift = pitchMode === "written" && Number.isInteger(detail.transpose) ? detail.transpose : 0;
    return { standard: standard.map(midi => midi + shift), advanced: full.map(midi => midi + shift) };
  }

  function transposeText(value) {
    if (!Number.isInteger(value)) return "";
    const intervals = [
      ["完全", 1], ["短", 2], ["長", 2], ["短", 3], ["長", 3], ["完全", 4],
      ["増", 4], ["完全", 5], ["短", 6], ["長", 6], ["短", 7], ["長", 7]
    ];
    const germanNames = ["C", "Des", "D", "Es", "E", "F", "Fis", "G", "As", "A", "B", "H"];
    const semitones = Math.abs(value);
    const [quality, simpleDegree] = intervals[semitones % 12];
    const degree = simpleDegree + Math.floor(semitones / 12) * 7;
    // The instrument's tuning is the inverse of the concert-to-written offset.
    const tuning = germanNames[((-value % 12) + 12) % 12];
    return `記譜音：${quality}${degree}度${value === 0 ? "" : value > 0 ? "上" : "下"}（in ${tuning}）`;
  }

  function remarksText(detail) {
    for (const key of ["description", "remarks", "remark", "notes", "note", "comment"]) {
      const value = detail[key];
      const text = typeof value === "string" ? value : value?.ja;
      if (typeof text === "string" && text.trim()) return text.trim();
    }
    return "";
  }

  function instrument(name, label, detail) {
    const article = element("article", "range-instrument");
    article.dataset.instrument = name;
    const header = element("header");
    header.append(element("h3", "", label), element("p", "range-instrument-en", name));
    const transposition = transposeText(detail.transpose);
    if (transposition) header.append(element("p", "range-transpose", transposition));
    article.append(header);
    const figure = element("figure");
    const score = element("div", "range-score");
    const caption = element("figcaption");
    figure.append(score, caption);
    article.append(figure);
    const remarks = remarksText(detail);
    if (remarks) article.append(element("p", "range-remarks", `備考：${remarks}`));
    figures.set(score, { detail, label, caption });
    return article;
  }

  function category(key, node, first = false) {
    const group = element("details", "range-group");
    group.open = first;
    group.append(element("summary", "", node.name || key));
    const metadata = node.detail || node.details || {};
    const instruments = element("div", "range-instruments");
    Object.entries(node.insts || {}).forEach(([name, label]) => {
      const detail = metadata[name] || {};
      const hasRange = [detail.minMidiStandard, detail.maxMidiStandard, detail.minMidiAdvanced, detail.maxMidiAdvanced].some(validMidi);
      if (hasRange || remarksText(detail)) instruments.append(instrument(name, label, detail));
    });
    if (instruments.children.length) group.append(instruments);
    Object.entries(node.groups || {}).forEach(([name, child]) => {
      const subgroup = category(name, child);
      if (subgroup) group.append(subgroup);
    });
    if (group.children.length === 1) return null;
    group.addEventListener("toggle", scheduleRender);
    return group;
  }

  function render(score, entry) {
    const range = ranges(entry.detail);
    score.replaceChildren();
    entry.caption.replaceChildren();
    if (!range) {
      score.append(element("p", "range-unpitched", "音域の指定なし"));
      return;
    }
    const numbers = element("dl", "range-numbers");
    [["標準音域", range.standard], ["演奏音域", range.advanced]].forEach(([label, values]) => {
      const pair = element("div");
      pair.append(element("dt", "", label), element("dd", "", `${noteName(values[0])} – ${noteName(values[1])}`));
      numbers.append(pair);
    });
    entry.caption.append(numbers);
    const VF = window.Vex.Flow;
    const width = Math.max(260, Math.min(760, score.clientWidth));
    const renderer = new VF.Renderer(score, VF.Renderer.Backends.SVG);
    renderer.resize(width, 360);
    const context = renderer.getContext();
    const low = Math.min(...range.standard, ...range.advanced);
    const high = Math.max(...range.standard, ...range.advanced);
    const grand = high - low > 48 && low < 60 && high >= 72;
    const clef = (low + high) / 2 < 60 ? "bass" : "treble";
    const staves = {};
    (grand ? ["treble", "bass"] : [clef]).forEach((type, index) => {
      const stave = new VF.Stave(0, 80 + index * 100, width - 1);
      stave.addClef(type).setContext(context).draw();
      staves[type] = stave;
    });
    if (grand) new VF.StaveConnector(staves.treble, staves.bass).setType(VF.StaveConnector.type.BRACE).setContext(context).draw();
    const endpoints = [];
    if (range.advanced[0] !== range.standard[0]) endpoints.push({ midi: range.advanced[0], type: "advanced-low" });
    endpoints.push({ midi: range.standard[0], type: "standard-low" }, { midi: range.standard[1], type: "standard-high" });
    if (range.advanced[1] !== range.standard[1]) endpoints.push({ midi: range.advanced[1], type: "advanced-high" });
    const positions = endpoints.map((endpoint, index) => {
      const type = grand ? (endpoint.midi < 60 ? "bass" : "treble") : clef;
      const reference = endpoint.type.endsWith("low")
        ? Math.min(range.standard[0], range.advanced[0])
        : Math.max(range.standard[1], range.advanced[1]);
      const shift = octaveShift(reference, type);
      const note = new VF.StaveNote({ keys: [noteKey(endpoint.midi)], duration: "w", clef: type, octave_shift: shift });
      if (noteKeys[endpoint.midi % 12].length > 1) note.addModifier(new VF.Accidental("b"), 0);
      const x = 65 + index * (width - 105) / (endpoints.length - 1);
      note.setStave(staves[type]);
      note.addToModifierContext(new VF.ModifierContext());
      const tick = new VF.TickContext().addTickable(note).preFormat().setX(0);
      tick.setX(x - note.getAbsoluteX());
      note.setContext(context).draw();
      return { ...endpoint, shift, line: note.getKeyProps()[0].line,
        x: note.getAbsoluteX() + note.getGlyphWidth() / 2, y: note.getYs()[0] };
    });
    const svg = score.querySelector("svg");
    positions.filter(note => note.shift !== 0).forEach(note => {
      const label = document.createElementNS(svgNS, "text");
      const count = Math.abs(note.shift);
      label.textContent = `${count === 1 ? "8" : count === 2 ? "15" : "22"}${note.shift > 0 ? (count === 1 ? "va" : "ma") : (count === 1 ? "vb" : "mb")}`;
      label.setAttribute("x", note.x);
      label.setAttribute("y", note.y + (note.shift > 0 ? -24 : 30));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("class", "range-octave-label");
      label.dataset.octaveShift = String(note.shift);
      label.dataset.midi = String(note.midi);
      svg.append(label);
    });
    for (let i = 1; i < positions.length; i += 1) {
      const start = positions[i - 1];
      const end = positions[i];
      const solid = start.type === "standard-low" && end.type === "standard-high";
      const line = document.createElementNS(svgNS, "line");
      const padding = 17;
      const fraction = Math.min(0.4, padding / Math.max(1, end.x - start.x));
      line.setAttribute("x1", start.x + (end.x - start.x) * fraction);
      line.setAttribute("y1", start.y + (end.y - start.y) * fraction);
      line.setAttribute("x2", end.x - (end.x - start.x) * fraction);
      line.setAttribute("y2", end.y - (end.y - start.y) * fraction);
      line.setAttribute("class", `range-connector${solid ? "" : " is-advanced"}`);
      svg.append(line);
    }
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `${entry.label}（${pitchMode === "concert" ? "実音" : "記譜音"}）：標準 ${noteName(range.standard[0])}から${noteName(range.standard[1])}、演奏 ${noteName(range.advanced[0])}から${noteName(range.advanced[1])}`);
    svg.dataset.endpoints = String(endpoints.length);
    svg.dataset.pitches = JSON.stringify(positions.map(({ midi, shift, line }) => ({ midi, shift, line })));
    const bounds = svg.getBBox();
    const top = Math.floor(bounds.y - 12);
    const height = Math.ceil(bounds.height + 24);
    svg.setAttribute("viewBox", `${Math.min(-14, bounds.x - 4)} ${top} ${width + 18} ${height}`);
    svg.setAttribute("height", height);
    svg.setAttribute("width", width + 18);
    svg.style.removeProperty("width");
    svg.style.removeProperty("height");
  }

  function scheduleRender() {
    cancelAnimationFrame(renderFrame);
    renderFrame = requestAnimationFrame(() => {
      figures.forEach((entry, score) => {
        if (!score.getClientRects().length || score.closest("details:not([open])")) return;
        try {
          render(score, entry);
        } catch (error) {
          console.error(error);
          score.replaceChildren(element("p", "range-unpitched", "楽譜を表示できませんでした。"));
        }
      });
    });
  }

  async function init() {
    status.hidden = false;
    try {
      let data;
      try {
        if (location.protocol === "file:") throw new Error("Local file");
        const response = await fetch("songlist/inst.json", { cache: "no-store" });
        if (!response.ok) throw new Error(`inst.json: ${response.status}`);
        data = await response.json();
      } catch {
        data = JSON.parse(document.getElementById("instrument-data-fallback").textContent);
      }
      const roots = Array.isArray(data) ? data : [data];
      if (!roots.length || !window.Vex?.Flow) throw new Error("Instrument data or notation renderer missing");
      let first = true;
      roots.forEach(root => Object.entries(root).forEach(([key, node]) => {
        const group = category(key, node, first);
        if (group) {
          groups.append(group);
          first = false;
        }
      }));
      status.hidden = true;
      document.querySelectorAll('input[name="range-pitch"]').forEach(input => input.addEventListener("change", () => {
        pitchMode = input.value;
        scheduleRender();
      }));
      if (window.ResizeObserver) new ResizeObserver(scheduleRender).observe(groups);
      else window.addEventListener("resize", scheduleRender);
      scheduleRender();
    } catch (error) {
      console.error(error);
      status.textContent = "楽器データを読み込めませんでした。";
    }
  }

  init();
})();
