import { Resvg } from "@resvg/resvg-js";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { fixed } from "./numbers";
import { multiple, reference, Results, seconds, workerLabel } from "./results";

const ink = "#16181d", muted = "#586070", paper = "#fbfaf7", rule = "#e4e1d8";
const green = "#1f7a5c", bad = "#b93809";
const escape = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const rect = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;

function label(x: number, y: number, text: string, size = 18, color = ink, anchor = "start", bold = false, angle = 0) {
  return `<text transform="translate(${x} ${y}) rotate(${angle})" text-anchor="${anchor}" font-size="${size}"
    font-weight="${bold ? 700 : 400}" fill="${color}">${escape(text)}</text>`;
}

// fontDirs is set because resvg finds system fonts through fontconfig, which a minimal image lacks.
// Without a font it writes the chart with no text and reports no error.
function save(res: Results, name: string, width: number, height: number, items: string[]) {
  const { machine: m, rounds, started } = res.env;
  const footer = `${m.cpu}, ${m.physical_cores} cores, ${fixed(m.memory_gb,0)} GB. Whole-process wall time, median of up to ${rounds} runs, checkers taking turns. ${started.slice(0,10)}.${[...Map.groupBy(res.later, ([,run]) => run.env.started.slice(0,10))].map(([day,l]) => ` Other VMs, ${day}: ${l.map(([c]) => res.name(c)).join(", ")}.`).join("")}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" font-family="DejaVu Sans">
    ${rect(0,0,width,height,paper)}${items.join("")}${label(40,height-30,footer,16,muted)}</svg>`;
  const path = join(res.out,name);
  writeFileSync(path, new Resvg(svg, { font: { defaultFontFamily: "DejaVu Sans", fontDirs: ["/usr/share/fonts"] } }).render().asPng());
  console.log(`wrote ${path}`);
}

/**
 * Draws the ranking chart: one row per checker, a bar for its speed against TLC at the lowest
 * and the highest worker count, and its count of correct models and wrong answers.
 *
 * @param res The loaded results of one run folder.
 */
function ranking(res: Results) {
  const { one, many } = res;
  const order = res.ranked(one);
  const total = res.models.length;
  const bars = one === many ? [one] : [one, many];
  const top = 160, left = 380, end = top + 64 * order.length;
  const ratios = order.flatMap(c => bars.flatMap(w => res.speedup(c,w).ratio ?? []));
  const floor = Math.min(0.08, ...ratios) * 0.95;
  const limit = Math.max(1,...ratios) * 1.15;
  const x = (ratio: number) => left + 1190 * Math.log(ratio/floor) / Math.log(limit/floor);
  const items = [
    label(40,65,`${order.length} TLA+ model checkers on the same ${total} models`,34,ink,"start",true),
    label(40,113,`Solid bar: ${workerLabel(one)}.${one !== many ? ` Pale bar: ${workerLabel(many)}.` : ""} Ordered by models answered correctly, then by speed.`,21,muted),
    rect(left,end,1190,2,rule),
    label(40,end+76,"Speed against Java TLC (geometric mean over the models both get right, log scale). Right of the line is faster.",18,muted),
  ];
  for (let i = Math.ceil(Math.log10(floor)); i <= Math.floor(Math.log10(limit)); i++) {
    items.push(rect(x(10**i),top,2,end-top,rule), label(x(10**i),end+27,`${10**i}x`,17,muted,"middle"));
  }
  order.forEach((c,i) => {
    const y = top + 64*i + 32;
    const passed = res.passed(c,one), wrong = res.wrong(c);
    items.push(label(left-14,y+7,res.name(c),20,ink,"end"),
      label(1880,y+(wrong ? -5 : 6),`${passed}/${total} correct`,18,passed === total ? ink : muted,"end",passed === total));
    if (wrong) items.push(label(1880,y+19,`${wrong} wrong answer${wrong > 1 ? "s" : ""}`,17,bad,"end",true));
    for (const w of bars) {
      const ratio = res.speedup(c,w).ratio;
      if (!ratio) continue;
      const center = y + (one === many ? 0 : w === one ? -12 : 12);
      const color = c === reference ? (w === one ? "#9ca3af" : "#cfd2d6") : (w === one ? green : "#99c2b4");
      items.push(rect(left,center-10,x(ratio)-left,20,color));
    }
  });
  items.push(rect(x(1),top,2,end-top,ink));
  // Draw the numbers last, with a paper backing where a label crosses the reference line.
  order.forEach((c,i) => bars.forEach(w => {
    const ratio = res.speedup(c,w).ratio;
    if (!ratio) return;
    const y = top + 64*i + 32 + (one === many ? 0 : w === one ? -12 : 12);
    items.push(rect(x(ratio)+4,y-10,60,20,paper), label(x(ratio)+7,y+6,multiple(ratio),17,w === one ? ink : muted));
  }));
  save(res,"chart-ranking.png",1920,end+145,items);
}

/** Interpolate the original scale at 0.25x, 1x, 4x, 16x and 64x TLC speed. */
function heat(ratio: number) {
  const colors = [[233,161,120],[255,255,255],[191,227,210],[95,184,148],[31,122,92]];
  const value = Math.min(4,Math.max(0,1 + Math.log2(ratio)/2));
  const i = Math.min(3,Math.floor(value));
  const rgb = colors[i].map((v,j) => Math.round(v + (colors[i+1][j]-v)*(value-i)));
  return `rgb(${rgb.join(",")})`;
}

/**
 * Draws the model-by-checker grid for one worker count. A cell shows the median time, coloured by
 * speed against TLC, or the failure kind when the cell was not correct.
 *
 * @param res The loaded results of one run folder.
 * @param w The worker count to draw.
 */
function grid(res: Results, w: number) {
  const order = res.ranked(w);
  const left = 440, top = 285, width = 118, height = 50;
  const end = top + height * res.models.length;
  const items = [
    label(40,62,`Every model, every checker, ${workerLabel(w)}`,34,ink,"start",true),
    label(40,end+49,`Seconds, ${workerLabel(w)}. Green is faster than Java TLC, orange is slower. "fails" is a crash or an unsupported construct. WRONG is a finished run with a different answer.`,18,muted),
  ];
  order.forEach((c,i) => items.push(label(left+width*(i+0.45),top-15,res.name(c),19,ink,"start",false,-35)));
  res.models.forEach((m,i) => {
    const y = top + i*height;
    items.push(label(left-14,y+31,`${m.id}  ·  ${m.scenario}`,18,ink,"end"));
    order.forEach((c,j) => {
      const ref = res.referenceWall(c,m.id,w);
      const x = left + j*width, own = res.wall(c,m.id,w);
      const outcome = res.outcome(c,m.id,w);
      if (outcome === "absent") return;
      const wrong = outcome === "wrong";
      const ratio = ref && own ? ref/own : 1;
      const fill = own !== null ? heat(ratio) : wrong ? "#fde2d6" : "#efede6";
      const text = own !== null ? seconds(own) : wrong ? "WRONG" : outcome === "error" ? "fails" : "timeout";
      const color = own !== null ? (ratio > 42 ? "#fff" : ink) : wrong ? bad : muted;
      items.push(rect(x+1,y+1,width-2,height-2,fill),label(x+width/2,y+31,text,17,color,"middle",wrong));
    });
  });
  save(res,`chart-grid-w${w}.png`,Math.max(1920,left + width*order.length + 225),end+118,items);
}

export function charts(res: Results) {
  ranking(res);
  for (const w of res.workers) grid(res,w);
}
