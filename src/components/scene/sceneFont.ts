import { configureTextBuilder } from 'troika-three-text';
import font from '../../assets/fonts/Inter-Regular.woff';

/**
 * Without this, each 3D text takes its font from cdn.jsdelivr.net. For a sign that the font lacks, it would still ask
 * that server for another font. An empty list of fonts written in the address itself stops that, and the part after the
 * # keeps the names of files that the library adds out of the data.
 */
configureTextBuilder({
  defaultFontURL: font,
  unicodeFontsURL: `data:application/json,${encodeURIComponent('[1,{}]')}#`,
});

/**
 * Prepares for a 3D text what a person types. A sign that the font lacks would stop that 3D text for good, so whatever
 * is not in the Latin alphabet becomes a box.
 */
export const drawable = (typed: string) => typed.replace(/[^ -~\u00a0-\u0148]/gu, '□');
