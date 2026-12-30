import lesson001 from './entries/001';
import lesson002 from './entries/002';
import lesson003 from './entries/003';
import lesson004 from './entries/004';
import lesson005 from './entries/005';
import lesson006 from './entries/006';
import lesson007 from './entries/007';
import lesson008 from './entries/008';
import lesson009 from './entries/009';
import lesson010 from './entries/010';
import lesson011 from './entries/011';
import lesson012 from './entries/012';
import lesson013 from './entries/013';
import lesson014 from './entries/014';
import lesson015 from './entries/015';
import lesson016 from './entries/016';
import lesson017 from './entries/017';
import lesson018 from './entries/018';
import lesson019 from './entries/019';
import lesson020 from './entries/020';
import lesson021 from './entries/021';
import lesson022 from './entries/022';
import lesson023 from './entries/023';
import lesson024 from './entries/024';
import lesson025 from './entries/025';
import lesson026 from './entries/026';
import lesson027 from './entries/027';
import lesson028 from './entries/028';
import lesson029 from './entries/029';
import lesson030 from './entries/030';
import lesson031 from './entries/031';
import lesson032 from './entries/032';
import lesson033 from './entries/033';
import lesson034 from './entries/034';
import lesson035 from './entries/035';
import lesson036 from './entries/036';
import lesson037 from './entries/037';
import lesson038 from './entries/038';
import lesson039 from './entries/039';
import lesson040 from './entries/040';
import lesson041 from './entries/041';
import lesson042 from './entries/042';
import lesson043 from './entries/043';
import lesson044 from './entries/044';
import lesson045 from './entries/045';
import lesson046 from './entries/046';
import lesson047 from './entries/047';
import lesson048 from './entries/048';
import lesson049 from './entries/049';
import lesson050 from './entries/050';
import lesson051 from './entries/051';
import lesson052 from './entries/052';
import lesson053 from './entries/053';
import lesson054 from './entries/054';
import lesson055 from './entries/055';
import lesson056 from './entries/056';
import lesson057 from './entries/057';
import lesson058 from './entries/058';
import lesson059 from './entries/059';
import lesson060 from './entries/060';
import lesson061 from './entries/061';
import lesson062 from './entries/062';
import lesson063 from './entries/063';
import lesson064 from './entries/064';
import lesson065 from './entries/065';
import lesson066 from './entries/066';
import lesson067 from './entries/067';
import lesson068 from './entries/068';
import lesson069 from './entries/069';
import lesson070 from './entries/070';
import lesson071 from './entries/071';
import lesson072 from './entries/072';
import lesson073 from './entries/073';
import lesson074 from './entries/074';
import lesson075 from './entries/075';
import lesson076 from './entries/076';
import lesson077 from './entries/077';
import lesson078 from './entries/078';
import lesson079 from './entries/079';
import lesson080 from './entries/080';
import lesson081 from './entries/081';
import lesson082 from './entries/082';
import lesson083 from './entries/083';
import lesson084 from './entries/084';
import lesson085 from './entries/085';
import lesson086 from './entries/086';
import lesson087 from './entries/087';
import lesson088 from './entries/088';
import lesson089 from './entries/089';
import lesson090 from './entries/090';
import lesson091 from './entries/091';
import lesson092 from './entries/092';
import lesson093 from './entries/093';
import lesson094 from './entries/094';
import lesson095 from './entries/095';
import lesson096 from './entries/096';
import lesson097 from './entries/097';
import lesson098 from './entries/098';
import lesson099 from './entries/099';
import lesson100 from './entries/100';
import lesson101 from './entries/101';
import lesson102 from './entries/102';
import lesson103 from './entries/103';
import lesson104 from './entries/104';
import lesson105 from './entries/105';
import lesson106 from './entries/106';
import lesson107 from './entries/107';
import lesson108 from './entries/108';
import lesson109 from './entries/109';
import lesson110 from './entries/110';
import lesson111 from './entries/111';
import lesson112 from './entries/112';
import lesson113 from './entries/113';
import lesson114 from './entries/114';
import lesson115 from './entries/115';
import lesson116 from './entries/116';
import lesson117 from './entries/117';
import lesson118 from './entries/118';
import lesson119 from './entries/119';
import lesson120 from './entries/120';
import type { LessonContent, LessonEntry } from './types';

export { difficulties } from './difficulties';
export { introduction } from './introduction';
export { topics } from './topics';
export type { Difficulty } from './difficulties';
export type { TopicId } from './topics';
export type {
  ContentSection,
  Language,
  LessonContent,
  LessonEntry,
  Localized,
  TextBlock,
} from './types';

/** The 120 lessons, in order: lesson 1 is the first one. */
export const lessons: readonly LessonEntry[] = [
  lesson001,
  lesson002,
  lesson003,
  lesson004,
  lesson005,
  lesson006,
  lesson007,
  lesson008,
  lesson009,
  lesson010,
  lesson011,
  lesson012,
  lesson013,
  lesson014,
  lesson015,
  lesson016,
  lesson017,
  lesson018,
  lesson019,
  lesson020,
  lesson021,
  lesson022,
  lesson023,
  lesson024,
  lesson025,
  lesson026,
  lesson027,
  lesson028,
  lesson029,
  lesson030,
  lesson031,
  lesson032,
  lesson033,
  lesson034,
  lesson035,
  lesson036,
  lesson037,
  lesson038,
  lesson039,
  lesson040,
  lesson041,
  lesson042,
  lesson043,
  lesson044,
  lesson045,
  lesson046,
  lesson047,
  lesson048,
  lesson049,
  lesson050,
  lesson051,
  lesson052,
  lesson053,
  lesson054,
  lesson055,
  lesson056,
  lesson057,
  lesson058,
  lesson059,
  lesson060,
  lesson061,
  lesson062,
  lesson063,
  lesson064,
  lesson065,
  lesson066,
  lesson067,
  lesson068,
  lesson069,
  lesson070,
  lesson071,
  lesson072,
  lesson073,
  lesson074,
  lesson075,
  lesson076,
  lesson077,
  lesson078,
  lesson079,
  lesson080,
  lesson081,
  lesson082,
  lesson083,
  lesson084,
  lesson085,
  lesson086,
  lesson087,
  lesson088,
  lesson089,
  lesson090,
  lesson091,
  lesson092,
  lesson093,
  lesson094,
  lesson095,
  lesson096,
  lesson097,
  lesson098,
  lesson099,
  lesson100,
  lesson101,
  lesson102,
  lesson103,
  lesson104,
  lesson105,
  lesson106,
  lesson107,
  lesson108,
  lesson109,
  lesson110,
  lesson111,
  lesson112,
  lesson113,
  lesson114,
  lesson115,
  lesson116,
  lesson117,
  lesson118,
  lesson119,
  lesson120,
];

export function getLesson(id: number): LessonEntry | undefined {
  return lessons[id - 1];
}

type LoadContent = () => Promise<LessonContent>;

const from =
  (load: () => Promise<{ default: LessonContent }>): LoadContent =>
  async () =>
    (await load()).default;

// Written one by one because webpack and Vite have different ways to load files by pattern
const contentLoaders: Partial<Record<number, LoadContent>> = {
  0: from(() => import('./content/000')),
  1: from(() => import('./content/001')),
  2: from(() => import('./content/002')),
  3: from(() => import('./content/003')),
  4: from(() => import('./content/004')),
  5: from(() => import('./content/005')),
  6: from(() => import('./content/006')),
  7: from(() => import('./content/007')),
  8: from(() => import('./content/008')),
  9: from(() => import('./content/009')),
  10: from(() => import('./content/010')),
  11: from(() => import('./content/011')),
  12: from(() => import('./content/012')),
  24: from(() => import('./content/024')),
  32: from(() => import('./content/032')),
  33: from(() => import('./content/033')),
  34: from(() => import('./content/034')),
  35: from(() => import('./content/035')),
  37: from(() => import('./content/037')),
  38: from(() => import('./content/038')),
  40: from(() => import('./content/040')),
  41: from(() => import('./content/041')),
  42: from(() => import('./content/042')),
  44: from(() => import('./content/044')),
  45: from(() => import('./content/045')),
  47: from(() => import('./content/047')),
  48: from(() => import('./content/048')),
  60: from(() => import('./content/060')),
};

/**
 * The function that downloads the theory and the exercises of a lesson, or nothing if it has none.
 * Number 0 is the introduction.
 */
export function getContentLoader(id: number): LoadContent | undefined {
  return contentLoaders[id];
}
