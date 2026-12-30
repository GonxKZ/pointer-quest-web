/** The part that the scenes use of the library that draws the 3D texts. It has no types of its own. */
declare module 'troika-three-text' {
  export function configureTextBuilder(options: {
    defaultFontURL: string;
    unicodeFontsURL: string;
  }): void;
}
