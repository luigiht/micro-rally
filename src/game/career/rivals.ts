import type { StageTypeId } from '../stage/regions';

/**
 * The Career's made-up field. Every name here is invented; none is, or is
 * meant to be, a real driver. Edit freely: ids must stay unique and stable
 * (they seed each rival's times, so changing one re-rolls that rival).
 *
 * - `skill` 0–100 is pace: each point above 50 is a little quicker
 *   (`PACE_TUNING.skillPerPoint`).
 * - `consistency` 0–100 is how little their time varies from stage to stage.
 * - `tag` flavours the mishap rate: veterans rarely puncture or spin,
 *   aggressive drivers and rookies more often.
 * - `home` makes a regional specialist: they enter that region only.
 *   Without it the driver is a regular and enters every region.
 * - `affinity` adds (or takes) skill points on particular stage types.
 */

/** The cars rivals drive: the dealership's rally ladder, not its specials. */
export type RivalCarId =
  'hatchback' | 'coupe' | 't16' | 'saloon' | 'wrc' | 'groupb' | 'scrs' | 's1' | 'focus';

export type RivalTag = 'aggressive' | 'steady' | 'veteran' | 'rookie';

export interface Rival {
  id: string;
  name: string;
  /** ISO 3166-1 alpha-2 country code, shown as a small badge. */
  nation: string;
  carId: RivalCarId;
  skill: number;
  consistency: number;
  tag: RivalTag;
  home?: StageTypeId;
  affinity?: Partial<Record<StageTypeId, number>>;
}

export const RIVALS: readonly Rival[] = [
  // Regulars: the touring field, in every region.
  {
    id: 'lindqvist',
    name: 'Elsa Lindqvist',
    nation: 'SE',
    carId: 'wrc',
    skill: 76,
    consistency: 82,
    tag: 'steady',
    affinity: { lakeland: 4, arctic: 3 },
  },
  {
    id: 'varnier',
    name: 'Lucien Varnier',
    nation: 'FR',
    carId: 't16',
    skill: 73,
    consistency: 58,
    tag: 'aggressive',
    affinity: { forest: 5 },
  },
  {
    id: 'okafor',
    name: 'Tobi Okafor',
    nation: 'GB',
    carId: 'saloon',
    skill: 69,
    consistency: 76,
    tag: 'steady',
    affinity: { moorland: 4 },
  },
  {
    id: 'ferrandi',
    name: 'Giulia Ferrandi',
    nation: 'IT',
    carId: 'groupb',
    skill: 75,
    consistency: 54,
    tag: 'aggressive',
    affinity: { forest: 3, coastal: 3 },
  },
  {
    id: 'bjerke',
    name: 'Haldor Bjerke',
    nation: 'NO',
    carId: 's1',
    skill: 79,
    consistency: 88,
    tag: 'veteran',
    affinity: { alpine: 5, arctic: 6, desert: -4 },
  },
  {
    id: 'arrieta',
    name: 'Mateo Arrieta',
    nation: 'ES',
    carId: 'coupe',
    skill: 61,
    consistency: 46,
    tag: 'rookie',
    affinity: { desert: 4, savanna: 3 },
  },

  // Specialists: three per region, at home only.
  {
    id: 'ketola',
    name: 'Aino Ketola',
    nation: 'FI',
    carId: 'focus',
    skill: 72,
    consistency: 70,
    tag: 'veteran',
    home: 'pinewood',
  },
  {
    id: 'pemberton',
    name: 'Rhys Pemberton',
    nation: 'GB',
    carId: 'hatchback',
    skill: 57,
    consistency: 50,
    tag: 'rookie',
    home: 'pinewood',
  },
  {
    id: 'wenzel',
    name: 'Dario Wenzel',
    nation: 'DE',
    carId: 'saloon',
    skill: 65,
    consistency: 72,
    tag: 'steady',
    home: 'pinewood',
  },

  {
    id: 'hrubec',
    name: 'Pavel Hrubec',
    nation: 'CZ',
    carId: 't16',
    skill: 70,
    consistency: 58,
    tag: 'aggressive',
    home: 'autumnal',
  },
  {
    id: 'valcarcel',
    name: 'Inés Valcárcel',
    nation: 'ES',
    carId: 'hatchback',
    skill: 60,
    consistency: 55,
    tag: 'rookie',
    home: 'autumnal',
  },
  {
    id: 'verhelst',
    name: 'Jonas Verhelst',
    nation: 'BE',
    carId: 'wrc',
    skill: 73,
    consistency: 80,
    tag: 'veteran',
    home: 'autumnal',
  },

  {
    id: 'holmgren',
    name: 'Freja Holmgren',
    nation: 'SE',
    carId: 'focus',
    skill: 77,
    consistency: 76,
    tag: 'steady',
    home: 'lakeland',
  },
  {
    id: 'saarikko',
    name: 'Olli Saarikko',
    nation: 'FI',
    carId: 'coupe',
    skill: 64,
    consistency: 48,
    tag: 'rookie',
    home: 'lakeland',
  },
  {
    id: 'ekdahl',
    name: 'Malin Ekdahl',
    nation: 'SE',
    carId: 'saloon',
    skill: 69,
    consistency: 83,
    tag: 'veteran',
    home: 'lakeland',
  },

  {
    id: 'pryce',
    name: 'Gareth Pryce',
    nation: 'GB',
    carId: 's1',
    skill: 74,
    consistency: 66,
    tag: 'aggressive',
    home: 'moorland',
  },
  {
    id: 'llewellyn',
    name: 'Siân Llewellyn',
    nation: 'GB',
    carId: 'hatchback',
    skill: 62,
    consistency: 78,
    tag: 'steady',
    home: 'moorland',
  },
  {
    id: 'dunmore',
    name: 'Callum Dunmore',
    nation: 'IE',
    carId: 'scrs',
    skill: 71,
    consistency: 62,
    tag: 'veteran',
    home: 'moorland',
  },

  {
    id: 'castellane',
    name: 'Rémi Castellane',
    nation: 'FR',
    carId: 'scrs',
    skill: 78,
    consistency: 74,
    tag: 'veteran',
    home: 'forest',
  },
  {
    id: 'montanari',
    name: 'Chiara Montanari',
    nation: 'IT',
    carId: 'coupe',
    skill: 67,
    consistency: 50,
    tag: 'rookie',
    home: 'forest',
  },
  {
    id: 'benvenuti',
    name: 'Luca Benvenuti',
    nation: 'IT',
    carId: 'groupb',
    skill: 72,
    consistency: 58,
    tag: 'aggressive',
    home: 'forest',
  },

  {
    id: 'theodorou',
    name: 'Nikos Theodorou',
    nation: 'GR',
    carId: 'wrc',
    skill: 73,
    consistency: 70,
    tag: 'steady',
    home: 'coastal',
  },
  {
    id: 'carvalho',
    name: 'Sofia Carvalho',
    nation: 'PT',
    carId: 't16',
    skill: 68,
    consistency: 52,
    tag: 'aggressive',
    home: 'coastal',
  },
  {
    id: 'zammit',
    name: 'Marco Zammit',
    nation: 'MT',
    carId: 'saloon',
    skill: 63,
    consistency: 74,
    tag: 'rookie',
    home: 'coastal',
  },

  {
    id: 'kamau',
    name: 'Wanjiru Kamau',
    nation: 'KE',
    carId: 'focus',
    skill: 76,
    consistency: 72,
    tag: 'veteran',
    home: 'savanna',
  },
  {
    id: 'otieno',
    name: 'Amani Otieno',
    nation: 'KE',
    carId: 'hatchback',
    skill: 62,
    consistency: 50,
    tag: 'rookie',
    home: 'savanna',
  },
  {
    id: 'rensburg',
    name: 'Pieter van Rensburg',
    nation: 'ZA',
    carId: 'saloon',
    skill: 70,
    consistency: 64,
    tag: 'aggressive',
    home: 'savanna',
  },

  {
    id: 'gruber',
    name: 'Matthias Gruber',
    nation: 'AT',
    carId: 's1',
    skill: 79,
    consistency: 80,
    tag: 'veteran',
    home: 'alpine',
  },
  {
    id: 'favre',
    name: 'Léa Favre',
    nation: 'CH',
    carId: 'coupe',
    skill: 69,
    consistency: 66,
    tag: 'steady',
    home: 'alpine',
  },
  {
    id: 'pichler',
    name: 'Andrea Pichler',
    nation: 'IT',
    carId: 't16',
    skill: 66,
    consistency: 48,
    tag: 'rookie',
    home: 'alpine',
  },

  // The Arctic's ice expert: the fastest and steadiest specialist in the game.
  {
    id: 'nyberg',
    name: 'Sanna Nyberg',
    nation: 'FI',
    carId: 'focus',
    skill: 82,
    consistency: 86,
    tag: 'veteran',
    home: 'arctic',
  },
  {
    id: 'solstad',
    name: 'Eirik Solstad',
    nation: 'NO',
    carId: 'wrc',
    skill: 74,
    consistency: 60,
    tag: 'aggressive',
    home: 'arctic',
  },
  {
    id: 'kauppinen',
    name: 'Jari Kauppinen',
    nation: 'FI',
    carId: 'hatchback',
    skill: 63,
    consistency: 56,
    tag: 'rookie',
    home: 'arctic',
  },

  {
    id: 'benali',
    name: 'Youssef Benali',
    nation: 'MA',
    carId: 'groupb',
    skill: 78,
    consistency: 70,
    tag: 'veteran',
    home: 'desert',
  },
  {
    id: 'hamdan',
    name: 'Tariq Al-Hamdan',
    nation: 'JO',
    carId: 'scrs',
    skill: 72,
    consistency: 58,
    tag: 'aggressive',
    home: 'desert',
  },
  {
    id: 'duverger',
    name: 'Camille Duverger',
    nation: 'FR',
    carId: 'saloon',
    skill: 66,
    consistency: 76,
    tag: 'steady',
    home: 'desert',
  },
];

/** The rivals entered in a region of stage type `type`: every regular, plus that type's specialists. */
export function regionField(type: StageTypeId): Rival[] {
  return RIVALS.filter((r) => r.home === undefined || r.home === type);
}

/** A rival's skill on stage type `type`: their rating plus any affinity for it. */
export function skillOn(rival: Rival, type: StageTypeId): number {
  return rival.skill + (rival.affinity?.[type] ?? 0);
}

export function rivalById(id: string): Rival | undefined {
  return RIVALS.find((r) => r.id === id);
}
