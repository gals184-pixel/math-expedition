// Drawings and icons. To replace one, swap the SVG file in src/art.
// Audio is matched by phrase id: audio/<id>.mp3 (see audio/phrases.csv for the list).
import carrot from '../src/art/carrot.svg';
import apple from '../src/art/apple.svg';
import stone from '../src/art/stone.svg';
import rabbit from '../src/art/rabbit.svg';
import hedgehog from '../src/art/hedgehog.svg';
import bridge from '../src/art/bridge.svg';
import plate from '../src/art/plate.svg';
import basket from '../src/art/basket.svg';
import forest from '../src/art/forest.svg';
import hand from '../src/art/hand.svg';
import speaker from '../src/art/icon-speaker.svg';
import bulb from '../src/art/icon-bulb.svg';
import map from '../src/art/icon-map.svg';
import check from '../src/art/icon-check.svg';
import arrow from '../src/art/icon-arrow.svg';
import again from '../src/art/icon-again.svg';
import equal from '../src/art/icon-equal.svg';
import fix from '../src/art/icon-fix.svg';
import audio from 'virtual:audio';

export const ART = { carrot, apple, stone, rabbit, hedgehog, bridge, plate, basket, forest, hand };
export const ICONS = { speaker, bulb, map, check, arrow, again, equal, fix };
export const AUDIO = audio;
