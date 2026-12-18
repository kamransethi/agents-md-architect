#!/usr/bin/env node
// Build the README and launch illustrations with the Excalidraw CLI.
// Optional tooling: the generated .excalidraw, .svg, and .png files are committed.
//
// Usage:
//   node scripts/build-illustrations.mjs            # build every artboard
//   node scripts/build-illustrations.mjs hero       # build selected artboards
//
// Requires the `excalidraw` CLI (v1.4+) and an installed Chrome, Edge, or Firefox.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'assets');
const SOCIAL = path.join(ASSETS, 'social');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'agents-md-architect-art-'));

const C = {
  navy: '#0B1220',
  navySoft: '#111D33',
  navyLine: '#22324D',
  ink: '#0F172A',
  paper: '#F7F4EE',
  white: '#FFFFFF',
  cream: '#F8FAFC',
  mist: '#E2E8F0',
  line: '#CBD5E1',
  slate: '#475569',
  muted: '#64748B',
  dim: '#94A3B8',
  teal: '#14B8A6',
  tealBright: '#5EEAD4',
  tealSoft: '#CCFBF1',
  tealTint: '#F0FDFA',
  tealDark: '#0F766E',
  blue: '#2563EB',
  blueSoft: '#DBEAFE',
  blueTint: '#EFF6FF',
  blueDark: '#1D4ED8',
  violet: '#7C3AED',
  violetSoft: '#EDE9FE',
  violetTint: '#F5F3FF',
  violetDark: '#6D28D9',
  amber: '#D97706',
  amberBright: '#FBBF24',
  amberSoft: '#FEF3C7',
  amberTint: '#FFFBEB',
  amberDark: '#B45309',
  green: '#059669',
  greenBright: '#34D399',
  greenSoft: '#D1FAE5',
  greenTint: '#ECFDF5',
  greenDark: '#166534',
  rose: '#E11D48',
  roseSoft: '#FFE4E6',
  roseTint: '#FFF1F2',
  coral: '#FB7185',
  cyan: '#0891B2',
  cyanSoft: '#CFFAFE',
  cyanTint: '#ECFEFF',
};

function wrap(value, maxChars) {
  return String(value)
    .split('\n')
    .map((paragraph) => {
      const lines = [];
      let line = '';
      for (const word of paragraph.split(/\s+/).filter(Boolean)) {
        if (!line) line = word;
        else if (`${line} ${word}`.length <= maxChars) line += ` ${word}`;
        else {
          lines.push(line);
          line = word;
        }
      }
      if (line) lines.push(line);
      return lines.join('\n');
    })
    .join('\n');
}

function createScene(id, width, height, background) {
  const frameId = `frame-${id}`;
  let seq = 0;
  const nextId = (prefix) => `${id}-${prefix}-${++seq}`;
  const elements = [{ type: 'frame', id: frameId, x: 0, y: 0, width, height, name: id }];

  function push(el) {
    elements.push({ ...el, id: el.id || nextId(el.type), frameId, angle: 0, roughness: 0, groupIds: [], opacity: el.opacity ?? 100 });
  }

  function text({ x, y, w, text: value, size = 20, color = C.ink, font = 6, align = 'left', lh = 1.25, opacity = 100 }) {
    const lines = String(value).split('\n').length;
    push({
      type: 'text',
      x,
      y,
      width: w,
      height: size * lh * lines,
      text: value,
      fontSize: size,
      fontFamily: font,
      strokeColor: color,
      backgroundColor: 'transparent',
      textAlign: align,
      verticalAlign: 'top',
      lineHeight: lh,
      opacity,
    });
  }

  function rect({ id = null, x, y, w, h, bg = C.white, stroke = 'transparent', strokeWidth = 2, radius = 0, dashed = false, opacity = 100, label = null, labelSize = 18, labelFont = 6 }) {
    const shape = {
      type: 'rectangle',
      id: id || undefined,
      x,
      y,
      width: w,
      height: h,
      strokeColor: stroke,
      backgroundColor: bg,
      fillStyle: 'solid',
      strokeWidth,
      strokeStyle: dashed ? 'dashed' : 'solid',
      roundness: radius ? { type: 3 } : null,
      opacity,
    };
    if (label) shape.label = { text: label, fontSize: labelSize, fontFamily: labelFont, textAlign: 'center', verticalAlign: 'middle' };
    push(shape);
  }

  function ellipse({ x, y, w, h, bg = 'transparent', stroke = 'transparent', strokeWidth = 2, opacity = 100 }) {
    push({
      type: 'ellipse',
      x,
      y,
      width: w,
      height: h,
      strokeColor: stroke,
      backgroundColor: bg,
      fillStyle: 'solid',
      strokeWidth,
      strokeStyle: 'solid',
      opacity,
    });
  }

  function line({ x, y, points, color = C.line, width = 2, dashed = false, opacity = 100 }) {
    const xs = points.map(([px]) => px);
    const ys = points.map(([, py]) => py);
    push({
      type: 'line',
      x,
      y,
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys),
      points,
      strokeColor: color,
      backgroundColor: 'transparent',
      strokeWidth: width,
      strokeStyle: dashed ? 'dashed' : 'solid',
      opacity,
    });
  }

  function arrow({ x, y, points, color = C.ink, width = 2.5, dashed = false, endArrowhead = 'triangle', startArrowhead = null, start = null, end = null }) {
    const xs = points.map(([px]) => px);
    const ys = points.map(([, py]) => py);
    const shape = {
      type: 'arrow',
      x,
      y,
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys),
      points,
      strokeColor: color,
      backgroundColor: 'transparent',
      strokeWidth: width,
      strokeStyle: dashed ? 'dashed' : 'solid',
      startArrowhead,
      endArrowhead,
      elbowed: false,
      roundness: null,
    };
    // `start` / `end` make the CLI treat the arrow as a skeleton and bind both ends.
    if (start) shape.start = { id: start };
    if (end) shape.end = { id: end };
    push(shape);
  }

  function badge({ x, y, w, h, text: value, size = 16, font = 7, bg, fg = C.ink, stroke = fg, strokeWidth = 1, radius = Math.min(h / 2, 18), align = 'center' }) {
    rect({ x, y, w, h, bg, stroke, strokeWidth, radius });
    const lines = String(value).split('\n').length;
    const textY = y + (h - size * 1.25 * lines) / 2 - 1;
    text({ x, y: textY, w, text: value, size, color: fg, font, align, lh: 1.25 });
  }

  function dot({ cx, cy, r, bg, stroke = 'transparent' }) {
    ellipse({ x: cx - r, y: cy - r, w: r * 2, h: r * 2, bg, stroke });
  }

  return {
    id,
    width,
    height,
    frameId,
    text,
    rect,
    ellipse,
    line,
    arrow,
    badge,
    dot,
    toJSON() {
      return {
        type: 'excalidraw',
        version: 2,
        source: 'https://github.com/kamransethi/agents-md-architect',
        elements,
        appState: { viewBackgroundColor: background, gridSize: null },
        files: {},
      };
    },
  };
}

// ---------------------------------------------------------------------------
// 1. Hero — README header, GitHub social preview, LinkedIn link card.
// ---------------------------------------------------------------------------
function buildHero() {
  const s = createScene('hero', 1280, 640, C.navy);

  // Accent dots in the gutter between the message and the guide card.
  s.dot({ cx: 708, cy: 88, r: 7, bg: C.amberBright });
  s.dot({ cx: 686, cy: 112, r: 4, bg: C.tealBright });

  // Left: message.
  s.badge({ x: 64, y: 48, w: 318, h: 38, text: 'AGENTS.MD ARCHITECT', size: 15, bg: '#0E2A38', fg: C.tealBright, stroke: '#1E6B73' });
  s.text({ x: 64, y: 104, w: 630, text: 'Your coding agent', size: 58, color: C.cream, font: 7, lh: 1.05 });
  s.text({ x: 64, y: 168, w: 630, text: 'is smart.', size: 58, color: C.cream, font: 7, lh: 1.05 });
  s.text({ x: 64, y: 232, w: 630, text: "It just doesn't", size: 58, color: C.amberBright, font: 7, lh: 1.05 });
  s.text({ x: 64, y: 296, w: 630, text: 'know your repo.', size: 58, color: C.amberBright, font: 7, lh: 1.05 });
  s.text({
    x: 64,
    y: 380,
    w: 626,
    text: 'AGENTS.md Architect scans your repo and writes the operating\nguide your coding agent needs — then validates every line.',
    size: 20,
    color: '#CBD5E1',
    lh: 1.38,
  });

  // Install command.
  s.rect({ x: 64, y: 470, w: 632, h: 56, bg: C.cream, stroke: C.cream, radius: 14 });
  s.text({ x: 86, y: 486, w: 590, text: 'npx skills add kamransethi/agents-md-architect', size: 19, color: C.navy, font: 3 });
  s.text({
    x: 64,
    y: 578,
    w: 620,
    text: 'Open source · MIT · Zero dependencies · Any Agent Skills host',
    size: 15,
    color: C.dim,
  });

  // Right: the guide preview.
  s.text({ x: 772, y: 84, w: 250, text: 'WHAT YOUR AGENT READS', size: 15, color: C.tealBright, font: 7 });
  s.badge({ x: 1058, y: 80, w: 156, h: 32, text: 'VALIDATED', size: 14, bg: '#082F2B', fg: C.tealBright, stroke: '#14B8A6', radius: 16 });
  s.rect({ x: 760, y: 138, w: 462, h: 448, bg: '#020617', stroke: 'transparent', radius: 24, opacity: 55 });
  s.rect({ x: 752, y: 128, w: 462, h: 448, bg: C.cream, stroke: '#CBD5E1', strokeWidth: 2, radius: 24 });

  // File header.
  s.dot({ cx: 784, cy: 160, r: 6, bg: C.coral });
  s.dot({ cx: 802, cy: 160, r: 6, bg: C.amberBright });
  s.dot({ cx: 820, cy: 160, r: 6, bg: C.greenBright });
  s.text({ x: 840, y: 147, w: 200, text: 'AGENTS.md', size: 21, color: C.ink, font: 3 });
  s.badge({ x: 1078, y: 145, w: 112, h: 30, text: 'root guide', size: 14, font: 6, bg: '#DCFCE7', fg: C.greenDark, stroke: '#86EFAC', radius: 15 });
  s.line({ x: 776, y: 190, points: [[0, 0], [414, 0]], color: C.line, width: 2 });

  const rows = [
    { y: 204, tint: C.blueTint, soft: C.blueSoft, accent: C.blue, dark: C.blueDark, n: '1', title: 'Identity & architecture', detail: 'What this repo is. Where the boundaries are.' },
    { y: 292, tint: C.amberTint, soft: C.amberSoft, accent: C.amber, dark: C.amberDark, n: '2', title: 'Commands & done gate', detail: 'Exact commands. One clear done gate.' },
    { y: 380, tint: C.tealTint, soft: C.tealSoft, accent: C.teal, dark: C.tealDark, n: '3', title: 'Invariants & decisions', detail: 'Each rule names its enforcer or owner.' },
  ];
  for (const row of rows) {
    s.rect({ x: 776, y: row.y, w: 414, h: 78, bg: row.tint, stroke: row.soft, strokeWidth: 2, radius: 14 });
    s.rect({ x: 790, y: row.y + 17, w: 44, h: 44, bg: row.soft, stroke: row.accent, strokeWidth: 2, radius: 12 });
    s.text({ x: 790, y: row.y + 25, w: 44, text: row.n, size: 23, color: row.dark, font: 7, align: 'center' });
    s.text({ x: 848, y: row.y + 12, w: 330, text: row.title, size: 19, color: C.ink, font: 7 });
    s.text({ x: 848, y: row.y + 42, w: 332, text: row.detail, size: 15.5, color: C.slate });
  }

  // Validator result footer inside the card.
  s.ellipse({ x: 778, y: 486, w: 32, h: 32, bg: '#DCFCE7', stroke: '#86EFAC', strokeWidth: 2 });
  s.text({ x: 778, y: 491, w: 32, text: '✓', size: 18, color: C.greenDark, align: 'center' });
  s.text({ x: 822, y: 478, w: 250, text: 'Validated guide', size: 17, color: C.greenDark, font: 7 });
  s.text({ x: 822, y: 503, w: 260, text: 'Links, paths, commands, budget', size: 14.5, color: C.slate });
  s.badge({ x: 1094, y: 486, w: 96, h: 30, text: '0 errors', size: 15, font: 6, bg: '#DCFCE7', fg: C.greenDark, stroke: '#86EFAC', radius: 15 });

  return s;
}

// ---------------------------------------------------------------------------
// 2. How it works — four-step workflow for README and LinkedIn.
// ---------------------------------------------------------------------------
function buildHowItWorks() {
  const s = createScene('how-it-works', 1200, 800, C.paper);

  s.badge({ x: 48, y: 42, w: 170, h: 30, text: 'THE WORKFLOW', size: 14, bg: C.tealSoft, fg: C.tealDark, stroke: '#5EEAD4' });
  s.text({ x: 48, y: 82, w: 1104, text: 'From cold repo to a guide your agent can use.', size: 42, color: C.ink, font: 7, lh: 1.1 });
  s.text({
    x: 48,
    y: 140,
    w: 1104,
    text: 'One skill. Four steps. Evidence before edits — and a validator at the finish line.',
    size: 20,
    color: C.slate,
  });

  const steps = [
    {
      x: 48,
      tint: C.blueTint,
      soft: C.blueSoft,
      accent: C.blue,
      dark: C.blueDark,
      n: '1',
      title: 'Deep scan',
      desc: 'Maps entry points, commands, CI checks, owners, docs, and existing agent files.',
      artifact: 'scan-repo.mjs',
    },
    {
      x: 333,
      tint: C.violetTint,
      soft: C.violetSoft,
      accent: C.violet,
      dark: C.violetDark,
      n: '2',
      title: 'Design first',
      desc: 'Chooses root vs scoped guides, reads the playbook, and builds an evidence ledger before drafting.',
      artifact: 'evidence ledger',
    },
    {
      x: 618,
      tint: C.amberTint,
      soft: C.amberSoft,
      accent: C.amber,
      dark: C.amberDark,
      n: '3',
      title: 'Write & preserve',
      desc: 'Uses a strong skeleton, keeps accurate existing rules, and gives every fact one home.',
      artifact: 'AGENTS.md',
    },
    {
      x: 903,
      tint: C.greenTint,
      soft: C.greenSoft,
      accent: C.green,
      dark: C.greenDark,
      n: '4',
      title: 'Validate & score',
      desc: 'Checks budgets, links, anchors, commands, and placeholders, then scores 12 dimensions.',
      artifact: 'validate-agents.mjs',
    },
  ];

  const cardY = 192;
  const cardW = 249;
  const cardH = 402;
  for (const [index, step] of steps.entries()) {
    const { x } = step;
    s.rect({ id: `step-${index + 1}`, x, y: cardY, w: cardW, h: cardH, bg: C.white, stroke: step.soft, strokeWidth: 2, radius: 20 });
    s.ellipse({ x: x + 20, y: cardY + 20, w: 48, h: 48, bg: step.soft, stroke: step.accent, strokeWidth: 2 });
    s.text({ x: x + 20, y: cardY + 30, w: 48, text: step.n, size: 23, color: step.dark, font: 7, align: 'center' });
    s.text({ x: x + 82, y: cardY + 34, w: 140, text: `STEP ${step.n}`, size: 14, color: step.dark, font: 7 });
    s.text({ x: x + 20, y: cardY + 86, w: cardW - 36, text: step.title, size: 24, color: C.ink, font: 7, lh: 1.15 });
    s.line({ x: x + 21, y: cardY + 126, points: [[0, 0], [38, 0]], color: step.accent, width: 3.5 });
    s.text({ x: x + 20, y: cardY + 142, w: cardW - 38, text: wrap(step.desc, 24), size: 16.5, color: C.slate, lh: 1.38 });

    s.rect({ x: x + 18, y: cardY + cardH - 88, w: cardW - 36, h: 70, bg: '#F8FAFC', stroke: '#E2E8F0', strokeWidth: 1.5, radius: 12 });
    s.text({ x: x + 32, y: cardY + cardH - 77, w: 160, text: 'ARTIFACT', size: 12.5, color: C.muted, font: 7 });
    const isCode = step.artifact.includes('.');
    s.text({
      x: x + 32,
      y: cardY + cardH - 55,
      w: cardW - 60,
      text: step.artifact,
      size: isCode ? 14.5 : 17,
      color: C.ink,
      font: isCode ? 3 : 6,
    });
  }

  for (let i = 0; i < steps.length - 1; i++) {
    s.arrow({
      x: steps[i].x + cardW,
      y: cardY + cardH / 2,
      points: [[0, 0], [steps[i + 1].x - steps[i].x - cardW, 0]],
      color: C.muted,
      width: 2.5,
      start: `step-${i + 1}`,
      end: `step-${i + 2}`,
    });
  }

  // Output strip.
  s.rect({ x: 48, y: 620, w: 1104, h: 112, bg: C.navy, stroke: C.navy, radius: 20 });
  s.text({ x: 76, y: 637, w: 160, text: 'YOU GET', size: 14, color: C.tealBright, font: 7 });
  s.text({
    x: 76,
    y: 659,
    w: 1048,
    text: 'A budgeted AGENTS.md   ·   scoped guides when they earn it   ·   a validation trail   ·   a scorecard',
    size: 19,
    color: C.cream,
  });
  s.text({
    x: 76,
    y: 693,
    w: 1048,
    text: 'Evidence over invention. Zero validator errors. Any remaining warning is explained.',
    size: 15,
    color: '#94A3B8',
  });
  s.text({ x: 48, y: 758, w: 700, text: 'github.com/kamransethi/agents-md-architect', size: 13.5, color: C.muted, font: 3 });

  return s;
}

// ---------------------------------------------------------------------------
// 3. Anatomy — square reference card for README and LinkedIn.
// ---------------------------------------------------------------------------
function buildAnatomy() {
  const s = createScene('anatomy', 1200, 1200, C.paper);

  s.badge({ x: 48, y: 42, w: 232, h: 30, text: 'THE OPERATING GUIDE', size: 14, bg: C.amberSoft, fg: C.amberDark, stroke: '#FCD34D' });
  s.text({ x: 48, y: 80, w: 1104, text: 'Anatomy of an AGENTS.md that works.', size: 46, color: C.ink, font: 7, lh: 1.1 });
  s.text({
    x: 48,
    y: 142,
    w: 1104,
    text: 'Short enough to load every session. Specific enough to change what the agent does first.',
    size: 20,
    color: C.slate,
  });

  // Left: the guide itself.
  const card = { x: 48, y: 204, w: 670, h: 938 };
  s.rect({ x: card.x, y: card.y, w: card.w, h: card.h, bg: C.white, stroke: C.line, strokeWidth: 2, radius: 24 });
  s.dot({ cx: 82, cy: 244, r: 7, bg: C.coral });
  s.dot({ cx: 102, cy: 244, r: 7, bg: C.amberBright });
  s.dot({ cx: 122, cy: 244, r: 7, bg: C.greenBright });
  s.text({ x: 148, y: 224, w: 320, text: 'AGENTS.md', size: 30, color: C.ink, font: 3 });
  s.badge({ x: 522, y: 224, w: 168, h: 36, text: 'root guide · budgeted', size: 15, font: 6, bg: '#DCFCE7', fg: C.greenDark, stroke: '#86EFAC', radius: 18 });
  s.line({ x: 76, y: 278, points: [[0, 0], [614, 0]], color: '#E2E8F0', width: 2 });

  const sections = [
    { n: '01', title: 'Identity & architecture', desc: 'What this is, plus the boundaries that shape every change.', accent: C.blue, soft: C.blueSoft, dark: C.blueDark },
    { n: '02', title: 'Read first', desc: 'The one architecture or design doc to open before editing.', accent: C.cyan, soft: C.cyanSoft, dark: C.cyan },
    { n: '03', title: 'STOP checklist', desc: 'Three to seven blockers to clear before code or an answer.', accent: C.violet, soft: C.violetSoft, dark: C.violetDark },
    { n: '04', title: 'Task routing', desc: 'Change types → the exact owner doc, skill, or file set.', accent: C.blue, soft: C.blueSoft, dark: C.blueDark },
    { n: '05', title: 'Commands & verification', desc: 'Exact setup, test, lint, build, and full-gate commands.', accent: C.amber, soft: C.amberSoft, dark: C.amberDark },
    { n: '06', title: 'Invariants & enforcers', desc: 'Each rule names its enforcer. Review-only stays separate.', accent: C.green, soft: C.greenSoft, dark: C.greenDark },
    { n: '07', title: 'Settled decisions', desc: 'What not to re-propose, linked to the rationale owner.', accent: C.rose, soft: C.roseSoft, dark: C.rose },
  ];

  const rowX = 72;
  const rowW = 622;
  const rowH = 102;
  const rowGap = 8;
  sections.forEach((section, index) => {
    const y = 296 + index * (rowH + rowGap);
    s.rect({ x: rowX, y, w: rowW, h: rowH, bg: '#F8FAFC', stroke: '#E2E8F0', strokeWidth: 1.5, radius: 14 });
    s.rect({ x: rowX, y, w: 7, h: rowH, bg: section.accent, stroke: 'transparent', radius: 4 });
    s.ellipse({ x: rowX + 22, y: y + 29, w: 42, h: 42, bg: section.soft, stroke: section.accent, strokeWidth: 2 });
    s.text({ x: rowX + 22, y: y + 39, w: 42, text: section.n, size: 16, color: section.dark, font: 7, align: 'center' });
    s.text({ x: rowX + 82, y: y + 15, w: 500, text: section.title, size: 22, color: C.ink, font: 7 });
    s.text({ x: rowX + 82, y: y + 53, w: 512, text: wrap(section.desc, 60), size: 16.5, color: C.slate, lh: 1.3 });
  });

  s.rect({ x: 72, y: 1076, w: 622, h: 46, bg: C.navy, stroke: C.navy, radius: 12 });
  s.text({
    x: 86,
    y: 1090,
    w: 594,
    text: "If a gate can't be met: stop, name the rule, say what you tried, and ask.",
    size: 15.5,
    color: C.cream,
    align: 'center',
  });

  // Right: why it works.
  s.text({ x: 752, y: 212, w: 300, text: 'WHY IT WORKS', size: 15, color: C.muted, font: 7 });
  const reasons = [
    { n: '01', title: 'Standing orders only', desc: 'The root stays small. Detail lives behind links with one owner.', accent: C.blue, soft: C.blueSoft, dark: C.blueDark },
    { n: '02', title: 'Evidence over invention', desc: 'Every command, path, and section comes from the repo — or it is left out.', accent: C.violet, soft: C.violetSoft, dark: C.violetDark },
    { n: '03', title: 'Enforcers, not slogans', desc: 'Enforced, review-only, and settled decisions stay in separate lanes.', accent: C.green, soft: C.greenSoft, dark: C.greenDark },
    { n: '04', title: 'A gate with a stop rule', desc: 'Done is proven by exact commands. If the gate cannot run, stop and ask.', accent: C.amber, soft: C.amberSoft, dark: C.amberDark },
  ];
  const reasonY = 240;
  const reasonH = 204;
  const reasonGap = 18;
  reasons.forEach((reason, index) => {
    const y = reasonY + index * (reasonH + reasonGap);
    s.rect({ x: 748, y, w: 404, h: reasonH, bg: C.white, stroke: '#E2E8F0', strokeWidth: 2, radius: 18 });
    s.rect({ x: 748, y, w: 7, h: reasonH, bg: reason.accent, stroke: 'transparent', radius: 4 });
    s.ellipse({ x: 774, y: y + 22, w: 42, h: 42, bg: reason.soft, stroke: reason.accent, strokeWidth: 2 });
    s.text({ x: 774, y: y + 32, w: 42, text: reason.n, size: 16, color: reason.dark, font: 7, align: 'center' });
    s.text({ x: 830, y: y + 25, w: 306, text: reason.title, size: 21, color: C.ink, font: 7 });
    s.text({ x: 776, y: y + 84, w: 350, text: wrap(reason.desc, 34), size: 17.5, color: C.slate, lh: 1.36 });
  });

  s.text({
    x: 48,
    y: 1164,
    w: 1104,
    text: 'github.com/kamransethi/agents-md-architect   ·   AGENTS.md Architect',
    size: 13.5,
    color: C.muted,
    font: 3,
    align: 'center',
  });

  return s;
}

// ---------------------------------------------------------------------------
// 4. Before / after — concrete examples from the acme-api example repo.
// ---------------------------------------------------------------------------
function buildBeforeAfter() {
  const s = createScene('before-after', 1200, 1200, C.paper);
  const roseDark = '#9F1239';
  const roseInk = '#7F1D1D';

  s.badge({ x: 48, y: 42, w: 188, h: 30, text: 'BEFORE / AFTER', size: 14, bg: C.roseSoft, fg: roseDark, stroke: '#FDA4AF' });
  s.text({ x: 48, y: 80, w: 1104, text: 'From wiki page to operating manual.', size: 46, color: C.ink, font: 7, lh: 1.1 });
  s.text({
    x: 48,
    y: 142,
    w: 1104,
    text: 'Both files are called AGENTS.md. Only one changes what the agent does first.',
    size: 20,
    color: C.slate,
  });

  const examples = [
    {
      category: 'COMMANDS',
      before: 'Run the usual checks before committing.',
      after: 'Focused test: npm test\nDone gate: npm run check',
    },
    {
      category: 'BOUNDARIES',
      before: 'Keep the architecture clean.',
      after: 'HTTP calls orders. Only src/orders/\nimports the store; npm run lint checks it.',
    },
    {
      category: 'SENSITIVE DATA',
      before: 'Be careful with user data and never break production.',
      after: 'Return customer.name only. Never log or\nserialize email, phone, or a raw\ncustomer object.',
    },
    {
      category: 'DONE GATE',
      before: 'Make sure everything works.',
      after: "Done when npm run check is green. If it can't run, stop, name the rule, and ask.",
    },
  ];

  const rowY0 = 198;
  const rowH = 184;
  const rowGap = 16;
  const leftX = 48;
  const rightX = 660;
  const cardW = 492;

  examples.forEach((example, index) => {
    const y = rowY0 + index * (rowH + rowGap);

    // Before card.
    s.rect({ x: leftX, y, w: cardW, h: rowH, bg: C.roseTint, stroke: '#FDA4AF', strokeWidth: 2, radius: 20 });
    s.text({ x: leftX + 24, y: y + 16, w: 300, text: `BEFORE · ${example.category}`, size: 14.5, color: roseDark, font: 7 });
    s.text({ x: leftX + 24, y: y + 50, w: 444, text: wrap(example.before, 40), size: 21.5, color: roseInk, lh: 1.35 });

    // After card.
    s.rect({ x: rightX, y, w: cardW, h: rowH, bg: C.greenTint, stroke: '#86EFAC', strokeWidth: 2, radius: 20 });
    s.text({ x: rightX + 24, y: y + 16, w: 300, text: `AFTER · ${example.category}`, size: 14.5, color: C.greenDark, font: 7 });
    s.text({ x: rightX + 24, y: y + 50, w: 444, text: wrap(example.after, 44), size: 21.5, color: C.ink, lh: 1.35 });

    // Transformation arrow in the gutter.
    s.arrow({ x: 560, y: y + rowH / 2, points: [[0, 0], [80, 0]], color: C.muted, width: 3.5 });
  });

  // Call to action.
  s.rect({ x: 48, y: 1010, w: 1104, h: 112, bg: C.navy, stroke: C.navy, radius: 20 });
  s.text({ x: 76, y: 1028, w: 180, text: 'TRY IT ON YOUR REPO', size: 14, color: C.tealBright, font: 7 });
  s.text({ x: 76, y: 1050, w: 590, text: 'Ready for a guide your agent can follow?', size: 24, color: C.cream, font: 7 });
  s.rect({ x: 684, y: 1044, w: 440, h: 44, bg: C.cream, stroke: C.cream, radius: 12 });
  s.text({ x: 702, y: 1057, w: 410, text: 'npx skills add kamransethi/agents-md-architect', size: 14.5, color: C.navy, font: 3 });

  s.text({
    x: 48,
    y: 1150,
    w: 1104,
    text: 'github.com/kamransethi/agents-md-architect   ·   AGENTS.md Architect',
    size: 13.5,
    color: C.muted,
    font: 3,
    align: 'center',
  });

  return s;
}

// ---------------------------------------------------------------------------
// 5. Evidence brief — research-led executive exhibit for README and LinkedIn.
// ---------------------------------------------------------------------------
function buildEvidence() {
  const s = createScene('evidence', 1200, 1500, C.paper);
  const cardStroke = '#E2E8F0';
  const roseInk = '#9F1239';

  // Header.
  s.badge({ x: 48, y: 34, w: 250, h: 30, text: 'AGENTS.MD · THE EVIDENCE', size: 13.5, bg: C.tealSoft, fg: C.tealDark, stroke: '#5EEAD4' });
  s.text({ x: 782, y: 39, w: 370, text: 'RESEARCH BRIEF  ·  DECEMBER 2026', size: 13, color: C.muted, font: 7, align: 'right' });
  s.line({ x: 48, y: 76, points: [[0, 0], [1104, 0]], color: C.line, width: 1.5 });
  s.text({ x: 48, y: 90, w: 1104, text: 'Adoption is mainstream.', size: 50, color: C.ink, font: 7, lh: 1.0 });
  s.text({ x: 48, y: 143, w: 1104, text: 'Impact is conditional.', size: 50, color: C.tealDark, font: 7, lh: 1.0 });
  s.text({
    x: 48,
    y: 200,
    w: 1104,
    text: 'The file is not a performance switch. Specific, repository-true instructions are.',
    size: 20,
    color: C.slate,
  });

  // 01 — Adoption.
  s.text({ x: 48, y: 246, w: 1104, text: '01  ·  ADOPTION IS ALREADY MAINSTREAM', size: 14, color: C.tealDark, font: 7 });
  s.rect({ x: 48, y: 272, w: 1104, h: 136, bg: C.white, stroke: cardStroke, strokeWidth: 1.5, radius: 18 });
  s.line({ x: 420, y: 292, points: [[0, 0], [0, 96]], color: cardStroke, width: 1.5 });
  s.line({ x: 716, y: 292, points: [[0, 0], [0, 96]], color: cardStroke, width: 1.5 });

  // Column 1: overall adoption.
  s.text({ x: 70, y: 284, w: 330, text: '26.3%', size: 46, color: C.tealDark, font: 7, lh: 1.05 });
  s.text({
    x: 70,
    y: 342,
    w: 334,
    text: 'of 22,854 popular, active repos (6,006)\ncarry a root AGENTS.md or CLAUDE.md',
    size: 14.8,
    color: C.slate,
    lh: 1.33,
  });

  // Column 2: top of the star distribution.
  s.text({ x: 444, y: 284, w: 250, text: '59.6%', size: 46, color: C.ink, font: 7, lh: 1.05 });
  s.text({
    x: 444,
    y: 342,
    w: 258,
    text: 'of the 89 repos with 100k+ stars;\nadoption rises with popularity.',
    size: 14.4,
    color: C.slate,
    lh: 1.33,
  });

  // Column 3: the format is consolidating.
  s.text({ x: 740, y: 286, w: 380, text: 'THE DEFAULT FORMAT', size: 12.5, color: C.tealDark, font: 7 });
  s.text({ x: 740, y: 305, w: 380, text: 'AGENTS.md is winning.', size: 20, color: C.ink, font: 7 });
  s.text({
    x: 740,
    y: 337,
    w: 384,
    text: 'New adopters now start there; dual-file repos\nusually point CLAUDE.md to it.',
    size: 14.4,
    color: C.slate,
    lh: 1.35,
  });

  // 02 — Evidence table.
  s.text({ x: 48, y: 430, w: 1104, text: '02  ·  WHAT THE EVIDENCE SAYS: THREE STUDIES, ONE PATTERN', size: 14, color: C.tealDark, font: 7 });
  s.rect({ x: 48, y: 450, w: 1104, h: 382, bg: C.white, stroke: cardStroke, strokeWidth: 1.5, radius: 18 });
  s.text({ x: 70, y: 464, w: 264, text: 'STUDY & DESIGN', size: 12.5, color: C.muted, font: 7 });
  s.text({ x: 378, y: 464, w: 320, text: 'HEADLINE RESULT', size: 12.5, color: C.muted, font: 7 });
  s.text({ x: 738, y: 464, w: 390, text: 'HOW TO READ IT', size: 12.5, color: C.muted, font: 7 });
  s.line({ x: 68, y: 488, points: [[0, 0], [1064, 0]], color: cardStroke, width: 1.5 });
  s.line({ x: 356, y: 464, points: [[0, 0], [0, 358]], color: cardStroke, width: 1.5 });
  s.line({ x: 718, y: 464, points: [[0, 0], [0, 358]], color: cardStroke, width: 1.5 });

  const studies = [
    {
      accent: C.amberDark,
      study: 'ETH Zurich · 2026',
      design: '4 agent/model pairs\n138 tasks + SWE-bench Lite',
      result: 'No general success lift.\nInference cost: +20% or more.',
      read: 'LLM-generated files cost more with no gain. Developer-written files beat generated ones (p=0.038), but not the no-file baseline (p=0.21).',
    },
    {
      accent: C.tealDark,
      study: 'JAWs 2026 · Lulla et al.',
      design: '1 agent (Codex) · 10 repos\n124 PRs · paired runs',
      result: 'Runtime: −28.6% median\nOutput tokens: −16.6% median',
      read: 'Faster, leaner runs with comparable task completion. Correctness was not evaluated — an efficiency signal, not a quality verdict.',
    },
    {
      accent: C.violetDark,
      study: 'REALM 2026 · Khatri',
      design: 'Claude Code + Codex · 3 repos\n17 tasks · 288 runs · gold tests',
      result: 'No measurable\ncorrectness gain.',
      read: 'Equivalence bound: 10–15pp. Failures were implementation-skill failures, not missing repository knowledge.',
    },
  ];

  studies.forEach((study, index) => {
    const y = 490 + index * 110;
    s.rect({ x: 68, y: y + 16, w: 5, h: 48, bg: study.accent, stroke: 'transparent', radius: 3 });
    s.text({ x: 84, y: y + 10, w: 262, text: study.study, size: 17.5, color: C.ink, font: 7, lh: 1.1 });
    s.text({ x: 84, y: y + 37, w: 264, text: study.design, size: 13.7, color: C.slate, lh: 1.32 });
    s.text({ x: 378, y: y + 18, w: 324, text: study.result, size: 19, color: study.accent, font: 7, lh: 1.2 });
    s.text({ x: 738, y: y + 13, w: 390, text: wrap(study.read, 48), size: 14.7, color: C.slate, lh: 1.35 });

    if (index < studies.length - 1) {
      s.line({ x: 68, y: y + 110, points: [[0, 0], [1064, 0]], color: cardStroke, width: 1.5 });
    }
  });

  // The pattern that ties the three studies together.
  s.rect({ x: 48, y: 846, w: 1104, h: 48, bg: C.amberTint, stroke: '#FCD34D', strokeWidth: 1.5, radius: 12 });
  s.rect({ x: 48, y: 846, w: 6, h: 48, bg: C.amber, stroke: 'transparent', radius: 3 });
  s.text({
    x: 70,
    y: 858,
    w: 1064,
    text: 'THE PATTERN: concrete commands, tools, and rules get followed. Generic repo tours mostly add cost.',
    size: 17.5,
    color: C.amberDark,
    font: 7,
    lh: 1.1,
  });

  // 03 — Quality gap.
  s.text({ x: 48, y: 916, w: 1104, text: '03  ·  THE QUALITY GAP: MOST FILES ARE NOT YET OPERATING MANUALS', size: 14, color: C.tealDark, font: 7 });
  const gaps = [
    { x: 48, stat: '74%', caption: 'of directives give no reason\n(341,852 statements analysed)' },
    { x: 424, stat: '1 in 3', caption: 'instruction sets show a generator,\ntool, shared-text or AI-creation trace' },
    { x: 800, stat: '~15%', caption: 'of context files cover security\n(14.8%) or performance (14.5%)' },
  ];
  gaps.forEach((gap) => {
    s.rect({ x: gap.x, y: 940, w: 352, h: 122, bg: C.white, stroke: cardStroke, strokeWidth: 1.5, radius: 16 });
    s.text({ x: gap.x + 22, y: 950, w: 308, text: gap.stat, size: 44, color: roseInk, font: 7, lh: 1.03 });
    s.text({ x: gap.x + 22, y: 1004, w: 308, text: gap.caption, size: 14.4, color: C.slate, lh: 1.3 });
  });

  // 04 — From evidence to an operating manual.
  s.text({ x: 48, y: 1080, w: 1104, text: '04  ·  FROM EVIDENCE TO AN OPERATING MANUAL', size: 14, color: C.tealDark, font: 7 });

  // Left: what earns a line.
  s.rect({ x: 48, y: 1104, w: 632, h: 264, bg: C.white, stroke: cardStroke, strokeWidth: 1.5, radius: 18 });
  s.text({ x: 72, y: 1117, w: 584, text: 'What earns a line in AGENTS.md', size: 22, color: C.ink, font: 7, lh: 1.0 });
  s.text({ x: 72, y: 1148, w: 584, text: 'The bar: does it change what the agent does first?', size: 14.4, color: C.slate });

  const principles = [
    { x: 72, y: 1178, color: C.blueDark, title: '01  Evidence, not invention', desc: 'Every path, command, and boundary traces to the repo.' },
    { x: 388, y: 1178, color: C.tealDark, title: '02  Standing orders, not a wiki', desc: 'Budgeted root guide. Deep detail stays behind links with one owner.' },
    { x: 72, y: 1248, color: C.amberDark, title: '03  Enforcers, not slogans', desc: 'Each invariant names the check, test, or reviewer that owns it.' },
    { x: 388, y: 1248, color: C.violetDark, title: '04  Done is a gate', desc: 'One exact proving command. If blocked: stop and ask.' },
  ];
  principles.forEach((principle) => {
    s.text({ x: principle.x, y: principle.y, w: 292, text: principle.title, size: 16.2, color: principle.color, font: 7, lh: 1.05 });
    s.text({ x: principle.x, y: principle.y + 22, w: 292, text: wrap(principle.desc, 36), size: 14.2, color: C.slate, lh: 1.33 });
  });
  s.line({ x: 72, y: 1318, points: [[0, 0], [584, 0]], color: cardStroke, width: 1.5 });
  s.text({ x: 72, y: 1329, w: 584, text: 'Result: a short, verified operating manual — not a repository tour.', size: 15.2, color: C.tealDark, font: 7 });

  // Right: the solution.
  s.rect({ x: 704, y: 1104, w: 448, h: 264, bg: C.navy, stroke: C.navy, radius: 18 });
  s.text({ x: 728, y: 1120, w: 400, text: 'THE SOLUTION', size: 13.2, color: C.tealBright, font: 7 });
  s.text({ x: 728, y: 1141, w: 400, text: 'AGENTS.md Architect', size: 26.5, color: C.cream, font: 7, lh: 1.05 });
  s.text({
    x: 728,
    y: 1180,
    w: 400,
    text: wrap('Scans repo evidence. Writes a budgeted operating manual. Validates every link, path, package script, and size budget.', 46),
    size: 15,
    color: '#CBD5E1',
    lh: 1.38,
  });
  s.text({ x: 728, y: 1250, w: 400, text: 'Scores 12 quality dimensions. Names the gaps.', size: 14.6, color: C.tealBright, font: 6 });
  s.badge({ x: 728, y: 1288, w: 118, h: 28, text: 'MIT · open source', size: 12, bg: '#0E2A38', fg: C.tealBright, stroke: '#1E6B73', radius: 14 });
  s.badge({ x: 854, y: 1288, w: 122, h: 28, text: '0 dependencies', size: 12, bg: '#0E2A38', fg: C.tealBright, stroke: '#1E6B73', radius: 14 });
  s.badge({ x: 984, y: 1288, w: 128, h: 28, text: '12-dimension audit', size: 12, bg: '#0E2A38', fg: C.tealBright, stroke: '#1E6B73', radius: 14 });
  s.text({ x: 728, y: 1330, w: 400, text: 'github.com/kamransethi/agents-md-architect', size: 13, color: C.dim, font: 3 });

  // Call to action.
  s.rect({ x: 48, y: 1380, w: 1104, h: 48, bg: C.navy, stroke: C.navy, radius: 12 });
  s.text({ x: 68, y: 1396, w: 72, text: 'TRY IT', size: 13, color: C.tealBright, font: 7 });
  s.text({ x: 146, y: 1393, w: 540, text: 'npx skills add kamransethi/agents-md-architect', size: 15.5, color: C.cream, font: 3 });
  s.text({ x: 700, y: 1389, w: 434, text: 'Open source · MIT · zero dependencies', size: 13.2, color: '#CBD5E1', font: 6, align: 'right' });
  s.text({ x: 700, y: 1406, w: 434, text: 'github.com/kamransethi/agents-md-architect', size: 12.6, color: C.tealBright, font: 3, align: 'right' });

  // Sources footnote.
  s.text({
    x: 48,
    y: 1436,
    w: 1104,
    text: 'Sources: Zarzycki 2026 (22,854-repo census); Gloaguen et al., ETH Zurich 2026 (CTXbench + SWE-bench Lite); Lulla et al., JAWs 2026 (10 repos, 124 PRs);\nKhatri, REALM 2026 (288 runs); Chatlatanagulchai et al. 2026 (2,303 files). Full methods, limits, and citations:\ngithub.com/kamransethi/agents-md-architect/blob/main/docs/research-brief.md',
    size: 13.2,
    color: C.muted,
    lh: 1.32,
  });

  return s;
}

// ---------------------------------------------------------------------------
// Registry and build driver.
// ---------------------------------------------------------------------------
const ARTBOARDS = {
  hero: { build: buildHero, output: { svg: 'hero.svg', png: 'social/hero.png', socialPreview: 'social-preview.png' } },
  'how-it-works': { build: buildHowItWorks, output: { svg: 'how-it-works.svg', png: 'social/how-it-works.png' } },
  anatomy: { build: buildAnatomy, output: { svg: 'anatomy.svg', png: 'social/anatomy.png' } },
  'before-after': { build: buildBeforeAfter, output: { svg: 'before-after.svg', png: 'social/before-after.png' } },
  evidence: { build: buildEvidence, output: { svg: 'evidence.svg', png: 'social/evidence.png' } },
};

function runExcalidraw(args) {
  const result = spawnSync('excalidraw', args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: { ...process.env, CI: '1', EXCALIDRAW_NO_UPDATE_NOTIFIER: '1' },
  });
  if (result.error) throw new Error(`Could not run the excalidraw CLI: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`excalidraw ${args[0]} failed with exit code ${result.status}`);
}

function buildArtboard(key) {
  const artboard = ARTBOARDS[key];
  if (!artboard) throw new Error(`Unknown artboard "${key}". Choose one of: ${Object.keys(ARTBOARDS).join(', ')}`);
  const scene = artboard.build();
  const skeleton = path.join(TMP, `${key}.skeleton.json`);
  fs.writeFileSync(skeleton, JSON.stringify(scene.toJSON(), null, 2));

  const sceneOut = path.join(ASSETS, `${key}.excalidraw`);
  fs.mkdirSync(ASSETS, { recursive: true });
  fs.mkdirSync(SOCIAL, { recursive: true });
  // Convert skeletons (labels, bound arrows) into a normal editable scene.
  runExcalidraw(['render', skeleton, '--out', sceneOut, '--frame-id', scene.frameId, '--padding', '0']);

  const svgOut = path.join(ASSETS, artboard.output.svg);
  fs.mkdirSync(path.dirname(svgOut), { recursive: true });
  runExcalidraw(['render', sceneOut, '--out', svgOut, '--frame-id', scene.frameId, '--format', 'svg', '--scale', '1', '--padding', '0']);

  const pngOut = path.join(ASSETS, artboard.output.png);
  fs.mkdirSync(path.dirname(pngOut), { recursive: true });
  runExcalidraw(['render', sceneOut, '--out', pngOut, '--frame-id', scene.frameId, '--format', 'png', '--scale', '2', '--padding', '0']);

  if (artboard.output.socialPreview) {
    // GitHub recommends 1280x640 and under 1 MB for the repository social preview.
    const previewOut = path.join(ASSETS, artboard.output.socialPreview);
    runExcalidraw(['render', sceneOut, '--out', previewOut, '--frame-id', scene.frameId, '--format', 'png', '--scale', '1', '--padding', '0']);
  }

  console.log(`Built ${key}: ${path.relative(ROOT, svgOut)}`);
}

const requested = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
const keys = requested.length > 0 ? requested : Object.keys(ARTBOARDS);

try {
  for (const key of keys) buildArtboard(key);
} finally {
  fs.rmSync(TMP, { recursive: true, force: true });
}
