// Grafismos regionais em pixel (gerados de limites estaduais públicos; simulação
// conceitual, sem precisão cartográfica). Traço em unidades de célula.
export type RegionGlyph = { w: number; h: number; d: string };

export const REGION_GLYPHS: Record<string, RegionGlyph> = {
  "AC": {
    "w": 13,
    "h": 9,
    "d": "M1 1.5 L1 1 L3 1 L3 2 L6 2 L6 3 L8 3 L8 4 L11 4 L11 5 L12 5 L12 6 L10 6 L10 7 L6 7 L6 5 L5 5 L5 6 L4 6 L4 5 L3 5 L3 4 L2 4 L2 3 L1 3 L1 2.5"
  },
  "AL": {
    "w": 13,
    "h": 9,
    "d": "M2 1 L2 1 L3 1 L3 2 L5 2 L5 3 L7 3 L7 2 L9 2 L9 1 L12 1 L12 2 L11 2 L11 3 L10 3 L10 5 L9 5 L9 6 L8 6 L8 7 L7 7 L7 6 L5 6 L5 5 L4 5 L4 4 L2 4 L2 3 L1 3 L1 2 L2 2 L2 2"
  },
  "AM": {
    "w": 13,
    "h": 10,
    "d": "M2 5 L2 5 L3 5 L3 4 L4 4 L4 3 L3 3 L3 2 L4 2 L4 1 L5 1 L5 2 L7 2 L7 1 L8 1 L8 3 L9 3 L9 2 L10 2 L10 3 L11 3 L11 4 L12 4 L12 5 L11 5 L11 8 L3 8 L3 7 L1 7 L1 6 L2 6 L2 6"
  },
  "AP": {
    "w": 12,
    "h": 13,
    "d": "M2 6 L2 6 L1 6 L1 5 L5 5 L5 4 L6 4 L6 3 L7 3 L7 1 L8 1 L8 2 L9 2 L9 5 L10 5 L10 6 L11 6 L11 8 L10 8 L10 9 L9 9 L9 10 L8 10 L8 11 L7 11 L7 12 L6 12 L6 11 L5 11 L5 10 L4 10 L4 7 L2 7 L2 7"
  },
  "BA": {
    "w": 13,
    "h": 13,
    "d": "M1 5 L1 3 L4 3 L4 2 L6 2 L6 1 L7 1 L7 2 L8 2 L8 1 L10 1 L10 2 L11 2 L11 3 L10 3 L10 4 L11 4 L11 5 L10 5 L10 7 L9 7 L9 8 L10 8 L10 9 L9 9 L9 12 L8 12 L8 9 L6 9 L6 8 L1 8 L1 6"
  },
  "CE": {
    "w": 12,
    "h": 13,
    "d": "M1 3 L1 1 L5 1 L5 2 L6 2 L6 3 L8 3 L8 4 L9 4 L9 5 L10 5 L10 6 L9 6 L9 7 L8 7 L8 8 L7 8 L7 12 L6 12 L6 11 L3 11 L3 9 L2 9 L2 6 L1 6 L1 4"
  },
  "ES": {
    "w": 9,
    "h": 13,
    "d": "M1 9.5 L1 9 L2 9 L2 8 L3 8 L3 6 L4 6 L4 5 L3 5 L3 4 L4 4 L4 3 L3 3 L3 2 L4 2 L4 1 L6 1 L6 2 L8 2 L8 6 L7 6 L7 7 L6 7 L6 10 L5 10 L5 11 L4 11 L4 12 L2 12 L2 11 L1 11 L1 10.5"
  },
  "GO": {
    "w": 13,
    "h": 13,
    "d": "M1 9 L1 8 L2 8 L2 7 L3 7 L3 5 L4 5 L4 3 L5 3 L5 1 L6 1 L6 2 L12 2 L12 5 L11 5 L11 6 L10 6 L10 10 L7 10 L7 11 L5 11 L5 12 L3 12 L3 11 L1 11 L1 10"
  },
  "MA": {
    "w": 11,
    "h": 13,
    "d": "M2 6.5 L2 5 L3 5 L3 3 L4 3 L4 1 L6 1 L6 3 L7 3 L7 2 L8 2 L8 3 L9 3 L9 4 L8 4 L8 8 L6 8 L6 9 L5 9 L5 12 L4 12 L4 11 L3 11 L3 10 L4 10 L4 9 L2 9 L2 7.5"
  },
  "MG": {
    "w": 13,
    "h": 12,
    "d": "M2 5 L2 5 L4 5 L4 4 L5 4 L5 2 L7 2 L7 1 L9 1 L9 2 L11 2 L11 3 L12 3 L12 4 L11 4 L11 7 L10 7 L10 9 L8 9 L8 10 L5 10 L5 7 L1 7 L1 6 L2 6 L2 6"
  },
  "MS": {
    "w": 13,
    "h": 13,
    "d": "M1 6 L1 4 L2 4 L2 2 L3 2 L3 1 L5 1 L5 2 L8 2 L8 3 L10 3 L10 4 L12 4 L12 6 L11 6 L11 8 L10 8 L10 9 L9 9 L9 10 L8 10 L8 11 L7 11 L7 12 L5 12 L5 9 L1 9 L1 7"
  },
  "MT": {
    "w": 13,
    "h": 13,
    "d": "M2 7 L2 5 L1 5 L1 2 L4 2 L4 1 L5 1 L5 3 L12 3 L12 8 L11 8 L11 9 L10 9 L10 10 L9 10 L9 11 L4 11 L4 10 L2 10 L2 8"
  },
  "PA": {
    "w": 13,
    "h": 13,
    "d": "M2 8 L2 6 L3 6 L3 5 L2 5 L2 4 L1 4 L1 2 L2 2 L2 1 L5 1 L5 2 L6 2 L6 4 L7 4 L7 3 L10 3 L10 4 L12 4 L12 6 L11 6 L11 7 L10 7 L10 9 L9 9 L9 11 L8 11 L8 12 L4 12 L4 11 L2 11 L2 9"
  },
  "PB": {
    "w": 13,
    "h": 9,
    "d": "M1 3.5 L1 2 L4 2 L4 1 L5 1 L5 3 L7 3 L7 2 L11 2 L11 3 L12 3 L12 5 L10 5 L10 6 L7 6 L7 7 L5 7 L5 5 L4 5 L4 6 L1 6 L1 4.5"
  },
  "PE": {
    "w": 13,
    "h": 10,
    "d": "M2 6 L2 5 L3 5 L3 6 L8 6 L8 5 L9 5 L9 7 L7 7 L7 8 L4 8 L4 7 L3 7 L3 8 L2 8 L2 7"
  },
  "PI": {
    "w": 10,
    "h": 13,
    "d": "M1 9 L1 8 L2 8 L2 7 L4 7 L4 6 L5 6 L5 2 L6 2 L6 1 L7 1 L7 2 L8 2 L8 9 L7 9 L7 10 L4 10 L4 12 L2 12 L2 11 L1 11 L1 10"
  },
  "PR": {
    "w": 13,
    "h": 10,
    "d": "M1 5 L1 4 L2 4 L2 2 L3 2 L3 1 L7 1 L7 2 L9 2 L9 3 L10 3 L10 5 L11 5 L11 6 L12 6 L12 7 L11 7 L11 8 L6 8 L6 9 L5 9 L5 8 L2 8 L2 7 L1 7 L1 6"
  },
  "RJ": {
    "w": 13,
    "h": 10,
    "d": "M2 6 L2 5 L7 5 L7 4 L8 4 L8 2 L9 2 L9 1 L10 1 L10 2 L12 2 L12 5 L11 5 L11 6 L9 6 L9 8 L2 8 L2 7"
  },
  "RN": {
    "w": 13,
    "h": 9,
    "d": "M2 4 L2 4 L3 4 L3 2 L4 2 L4 1 L6 1 L6 2 L11 2 L11 4 L12 4 L12 6 L7 6 L7 7 L4 7 L4 6 L5 6 L5 5 L3 5 L3 6 L1 6 L1 5 L2 5 L2 5"
  },
  "RO": {
    "w": 13,
    "h": 12,
    "d": "M3 5 L3 4 L2 4 L2 3 L4 3 L4 2 L6 2 L6 1 L8 1 L8 2 L9 2 L9 6 L12 6 L12 9 L11 9 L11 10 L8 10 L8 9 L6 9 L6 8 L4 8 L4 7 L3 7 L3 6"
  },
  "RR": {
    "w": 12,
    "h": 13,
    "d": "M2 4 L2 3 L6 3 L6 2 L8 2 L8 1 L9 1 L9 7 L10 7 L10 8 L11 8 L11 9 L9 9 L9 10 L8 10 L8 11 L6 11 L6 12 L5 12 L5 9 L4 9 L4 6 L2 6 L2 5"
  },
  "RS": {
    "w": 13,
    "h": 13,
    "d": "M2 4.5 L2 4 L3 4 L3 3 L4 3 L4 2 L5 2 L5 1 L9 1 L9 2 L10 2 L10 3 L12 3 L12 6 L10 6 L10 8 L9 8 L9 9 L8 9 L8 11 L7 11 L7 9 L6 9 L6 8 L4 8 L4 7 L3 7 L3 6 L2 6 L2 5.5"
  },
  "SC": {
    "w": 13,
    "h": 10,
    "d": "M1 2.5 L1 2 L7 2 L7 1 L12 1 L12 6 L11 6 L11 7 L10 7 L10 8 L9 8 L9 7 L8 7 L8 6 L7 6 L7 5 L5 5 L5 4 L1 4 L1 3.5"
  },
  "SE": {
    "w": 12,
    "h": 13,
    "d": "M2 1.5 L2 1 L4 1 L4 2 L6 2 L6 3 L8 3 L8 5 L10 5 L10 6 L11 6 L11 7 L8 7 L8 9 L7 9 L7 10 L6 10 L6 12 L3 12 L3 11 L2 11 L2 9 L1 9 L1 7 L3 7 L3 3 L2 3 L2 2.5"
  },
  "SP": {
    "w": 13,
    "h": 10,
    "d": "M2 3 L2 3 L3 3 L3 1 L8 1 L8 3 L9 3 L9 5 L11 5 L11 6 L10 6 L10 7 L8 7 L8 8 L6 8 L6 7 L5 7 L5 5 L1 5 L1 4 L2 4 L2 4"
  },
  "TO": {
    "w": 9,
    "h": 13,
    "d": "M1 8.5 L1 7 L2 7 L2 6 L3 6 L3 3 L4 3 L4 1 L5 1 L5 2 L6 2 L6 3 L5 3 L5 4 L6 4 L6 7 L7 7 L7 11 L6 11 L6 12 L2 12 L2 11 L1 11 L1 9.5"
  },
  "DF": {
    "w": 13,
    "h": 9,
    "d": "M1 5.5 L1 4 L2 4 L2 1 L11 1 L11 2 L12 2 L12 5 L11 5 L11 7 L12 7 L12 8 L1 8 L1 6.5"
  },
  "BR": {
    "w": 13,
    "h": 13,
    "d": "M2 2.5 L2 2 L4 2 L4 1 L5 1 L5 2 L8 2 L8 3 L10 3 L10 4 L12 4 L12 5 L11 5 L11 6 L10 6 L10 9 L8 9 L8 10 L7 10 L7 11 L5 11 L5 10 L6 10 L6 9 L5 9 L5 7 L4 7 L4 6 L3 6 L3 5 L1 5 L1 4 L2 4 L2 3.5"
  }
};
