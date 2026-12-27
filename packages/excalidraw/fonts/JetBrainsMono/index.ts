import { type ExcalidrawFontFaceDescriptor } from "../Fonts";

import JetBrainsLatin400Normal from "./jetbrains-mono-latin-400-normal.woff2";
import JetBrainsLatinExt400Normal from "./jetbrains-mono-latin-ext-400-normal.woff2";
import JetBrainsGreek400Normal from "./jetbrains-mono-greek-400-normal.woff2";
import JetBrainsExtra400Normal from "./jetbrains-mono-extra-400-normal.woff2";

import JetBrainsLatin700Normal from "./jetbrains-mono-latin-700-normal.woff2";
import JetBrainsLatinExt700Normal from "./jetbrains-mono-latin-ext-700-normal.woff2";
import JetBrainsGreek700Normal from "./jetbrains-mono-greek-700-normal.woff2";
import JetBrainsExtra700Normal from "./jetbrains-mono-extra-700-normal.woff2";

import JetBrainsLatin400Italic from "./jetbrains-mono-latin-400-italic.woff2";
import JetBrainsLatinExt400Italic from "./jetbrains-mono-latin-ext-400-italic.woff2";
import JetBrainsGreek400Italic from "./jetbrains-mono-greek-400-italic.woff2";
import JetBrainsExtra400Italic from "./jetbrains-mono-extra-400-italic.woff2";

import JetBrainsLatin700Italic from "./jetbrains-mono-latin-700-italic.woff2";
import JetBrainsLatinExt700Italic from "./jetbrains-mono-latin-ext-700-italic.woff2";
import JetBrainsGreek700Italic from "./jetbrains-mono-greek-700-italic.woff2";
import JetBrainsExtra700Italic from "./jetbrains-mono-extra-700-italic.woff2";

const JETBRAINS_RANGES = {
  LATIN:
    "U+D, U+20-7E, U+A0-FF, U+131, U+152-153, U+2BC, U+2C6, U+2DA, U+2DC, U+300-301, U+303-304, U+308-309, U+323, U+2013-2014, U+2018-201A, U+201C-201E, U+2022, U+2026, U+2032-2033, U+2039-203A, U+2044, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF",
  LATIN_EXT:
    "U+D, U+20, U+A0, U+100-130, U+134-151, U+154-17F, U+18F, U+192, U+1A0-1A1, U+1AF-1B0, U+1CD-1CE, U+1E6-1E7, U+1EA-1EB, U+1F4-1F5, U+1FC-1FF, U+218-21B, U+232-233, U+237, U+259, U+2B9-2BA, U+2BC, U+2C7, U+2C9, U+2DD, U+2F3, U+2F7, U+300-301, U+303-304, U+308-309, U+323, U+1E80-1E85, U+1E9E, U+1EF2-1EF9, U+2020, U+20AB, U+20AE, U+20BD, U+20BF, U+2113",
  GREEK:
    "U+D, U+20, U+A0, U+374-375, U+37E, U+384-38A, U+38C, U+38E-3A1, U+3A3-3CF, U+3D7",
  EXTRA:
    "U+2D8-2D9, U+2DB, U+302, U+306-307, U+30A-30C, U+30F, U+312, U+31B, U+325-328, U+336, U+338, U+2010, U+2021, U+2024, U+2030, U+2070, U+2074-207A, U+2080-2089, U+2115, U+212E, U+2190, U+2192, U+2194-2199, U+21E7, U+2200, U+2202-2203, U+2208-2209, U+220B-220C, U+220F-2211, U+2218-221A, U+221E, U+2223, U+2225, U+2227-2228, U+222B, U+2237, U+223C, U+2248-2249, U+2260-2261, U+2264-2265, U+2282-2287, U+2302-2305, U+2318, U+2325, U+2374, U+23FB-23FE, U+2500-25A1, U+25AA-25AB, U+25B2-25C7, U+25CA, U+25CC, U+25CE-25CF, U+25D4-25D5, U+25E7-25EB, U+25EF, U+26A0-26A1, U+2715, U+276E-2771, U+27E8-27E9, U+27F5-27F7, U+2B58",
};

const makeWeightFaces = (
  weight: string,
  style: string,
  files: { latin: string; latinExt: string; greek: string; extra: string },
): ExcalidrawFontFaceDescriptor[] => [
  {
    uri: files.extra,
    descriptors: { unicodeRange: JETBRAINS_RANGES.EXTRA, weight, style },
  },
  {
    uri: files.greek,
    descriptors: { unicodeRange: JETBRAINS_RANGES.GREEK, weight, style },
  },
  {
    uri: files.latinExt,
    descriptors: { unicodeRange: JETBRAINS_RANGES.LATIN_EXT, weight, style },
  },
  {
    uri: files.latin,
    descriptors: { unicodeRange: JETBRAINS_RANGES.LATIN, weight, style },
  },
];

export const JetBrainsMonoFontFaces: ExcalidrawFontFaceDescriptor[] = [
  ...makeWeightFaces("400", "normal", {
    latin: JetBrainsLatin400Normal,
    latinExt: JetBrainsLatinExt400Normal,
    greek: JetBrainsGreek400Normal,
    extra: JetBrainsExtra400Normal,
  }),
  ...makeWeightFaces("700", "normal", {
    latin: JetBrainsLatin700Normal,
    latinExt: JetBrainsLatinExt700Normal,
    greek: JetBrainsGreek700Normal,
    extra: JetBrainsExtra700Normal,
  }),
  ...makeWeightFaces("400", "italic", {
    latin: JetBrainsLatin400Italic,
    latinExt: JetBrainsLatinExt400Italic,
    greek: JetBrainsGreek400Italic,
    extra: JetBrainsExtra400Italic,
  }),
  ...makeWeightFaces("700", "italic", {
    latin: JetBrainsLatin700Italic,
    latinExt: JetBrainsLatinExt700Italic,
    greek: JetBrainsGreek700Italic,
    extra: JetBrainsExtra700Italic,
  }),
];
