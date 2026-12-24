/* הפריסות לפי עיצוב. עיצוב שלא מופיע כאן משתמש בפריסה הרגילה של העמודים (או בפריסה משלו: album.js, tifo.js) */
import { getDesign } from '../../core/design.js';
import * as poster from './poster.js';
import * as court from './court.js';
import * as paper from './paper.js';
import * as board from './board.js';
import * as kit from './kit.js';
import * as night from './night.js';
import * as city from './city.js';
import * as neu from './neu.js';
import * as liquid from './liquid.js';
import * as line from './line.js';

const LOOKS = { poster, court, paper, board, kit, night, city, neu, liquid, line };
export const look = () => LOOKS[getDesign()];
