export const W = 200;
export const D = 94;
export const T0 = 8;
export const T1 = 80;
export const TODAY = 70;

export const xOf = (t) => -W / 2 + ((t - T0) / (T1 - T0)) * W;
export const tOf = (x) => T0 + ((x + W / 2) / W) * (T1 - T0);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthLabel = (t) => {
  const m = Math.floor(t);
  return `${MONTHS[((m % 12) + 12) % 12]} ${2021 + Math.floor(m / 12)}`;
};

const unitsPerMonth = W / (T1 - T0);

const peak = (p) => {
  const mid = (p.start + p.end) / 2;
  const half = ((p.end - p.start) / 2) * unitsPerMonth;
  return {
    ...p,
    x: xOf(mid),
    H: p.H ?? p.months,
    sx: Math.max(half * 0.62, 5.5),
    sz: p.sz ?? 13,
  };
};

export const PEAKS = [
  peak({ id: "xbooker", name: "X-Booker", start: 15, end: 37, months: 22, z: -17, camp: 1 }),
  peak({ id: "helloscribe", name: "HelloScribe AI", start: 22, end: 41, months: 19, z: 13, camp: 2 }),
  peak({ id: "tambi", name: "Tambi.ai", start: 43, end: 45, months: 2, z: -3, camp: 3, sz: 7 }),
  peak({ id: "sequesto", name: "Sequesto", start: 45, end: 70, months: 25, z: -8, camp: 4 }),
  peak({ id: "inkphase", name: "Inkphase", start: 64, end: 65, months: 1, z: -31, side: true, sz: 6 }),
  peak({ id: "next", name: "Your team", start: 73, end: 78, months: null, H: 12, z: 3, next: true, sz: 9 }),
];

export const peakById = Object.fromEntries(PEAKS.map((p) => [p.id, p]));

export const FREELANCE = { id: "freelance", name: "Freelance", start: 10, end: TODAY };

export const STEP_TIME = {
  trailhead: 10,
  freelance: 10,
  xbooker: 26,
  helloscribe: 31.5,
  tambi: 44,
  sequesto: 57.5,
  inkphase: 64.5,
  next: 75.5,
};

export const SURVEY = [
  { id: "solo", at: "xbooker", dx: -14, dz: -9, big: "~90%", small: "of a SaaS built single-handedly" },
  { id: "gpt3", at: "helloscribe", dx: -24, dz: -4, big: "GPT-3", small: "agents before native tool calling" },
  { id: "load", at: "helloscribe", dx: -9, dz: 19, big: "5,000+", small: "concurrent users in load tests" },
  { id: "mem", at: "helloscribe", dx: 14, dz: 17, big: "2 GB to ~300 MB", small: "frontend memory" },
  { id: "mig", at: "helloscribe", dx: 21, dz: -12, big: "2,000+ users", small: "migrated, zero data loss" },
  { id: "wau", at: "sequesto", dx: -12, dz: 10, big: "~600 weekly users", small: "across 50+ companies" },
  { id: "docx", at: "sequesto", dx: 12, dz: 12, big: "3 wk / 5 wk", small: "DOCX, then PPTX generation" },
  { id: "go", at: "sequesto", dx: 19, dz: -12, big: "2 weeks", small: "full agent port to Go" },
];
