import { type ExcalidrawFontFaceDescriptor } from "../Fonts";

import SourceSerifLatin400Normal from "./source-serif-4-latin-400-normal.woff2";
import SourceSerifLatinExt400Normal from "./source-serif-4-latin-ext-400-normal.woff2";
import SourceSerifGreek400Normal from "./source-serif-4-greek-400-normal.woff2";
import SourceSerifExtra400Normal from "./source-serif-4-extra-400-normal.woff2";

import SourceSerifLatin700Normal from "./source-serif-4-latin-700-normal.woff2";
import SourceSerifLatinExt700Normal from "./source-serif-4-latin-ext-700-normal.woff2";
import SourceSerifGreek700Normal from "./source-serif-4-greek-700-normal.woff2";
import SourceSerifExtra700Normal from "./source-serif-4-extra-700-normal.woff2";

import SourceSerifLatin400Italic from "./source-serif-4-latin-400-italic.woff2";
import SourceSerifLatinExt400Italic from "./source-serif-4-latin-ext-400-italic.woff2";
import SourceSerifGreek400Italic from "./source-serif-4-greek-400-italic.woff2";
import SourceSerifExtra400Italic from "./source-serif-4-extra-400-italic.woff2";

import SourceSerifLatin700Italic from "./source-serif-4-latin-700-italic.woff2";
import SourceSerifLatinExt700Italic from "./source-serif-4-latin-ext-700-italic.woff2";
import SourceSerifGreek700Italic from "./source-serif-4-greek-700-italic.woff2";
import SourceSerifExtra700Italic from "./source-serif-4-extra-700-italic.woff2";

const SOURCE_SERIF_RANGES = {
  LATIN:
    "U+20-7E, U+A0-FF, U+131, U+152-153, U+2BB-2BC, U+2C6, U+2DA, U+2DC, U+300-301, U+303-304, U+308-309, U+323, U+329, U+2002, U+2009, U+200B, U+2013-2014, U+2018-201A, U+201C-201E, U+2022, U+2026, U+2032-2033, U+2039-203A, U+2044, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215",
  LATIN_EXT:
    "U+20, U+A0, U+100-12B, U+12E-130, U+134-151, U+154-165, U+168-17F, U+18F, U+192, U+1A0-1A1, U+1AF-1B0, U+1CD-1DC, U+1E6-1E7, U+1F8-1F9, U+218-21B, U+237, U+251, U+259, U+261, U+2B0, U+2B2-2B3, U+2B7-2B8, U+2BC, U+2BE-2BF, U+2C7-2CC, U+2DD, U+2E1-2E3, U+300-301, U+303-304, U+308-309, U+323, U+329, U+1D43, U+1D47-1D49, U+1D4D, U+1D4F-1D50, U+1D52, U+1D56-1D58, U+1D5B, U+1D9C, U+1DA0, U+1DBB, U+1E0C-1E0F, U+1E20-1E21, U+1E24-1E25, U+1E2A-1E2B, U+1E36-1E3B, U+1E3E-1E3F, U+1E42-1E49, U+1E5A-1E63, U+1E6C-1E6F, U+1E80-1E85, U+1E8E-1E8F, U+1E92-1E93, U+1E97, U+1E9E, U+1EF2-1EF9, U+2020, U+20A1, U+20A4, U+20A6-20A7, U+20A9, U+20AB, U+20AE, U+20B1-20B2, U+20B4-20B5, U+20B8-20BA, U+20BD, U+20BF, U+2113",
  GREEK:
    "U+20, U+A0, U+374-375, U+37E, U+384-38A, U+38C, U+38E-3A1, U+3A3-3CE, U+3D7, U+3D9, U+3DB, U+3DD, U+3E1",
  EXTRA:
    "U+2D8-2D9, U+2DB, U+302, U+306-307, U+30A-30C, U+31B, U+324, U+326-328, U+32E, U+331, U+2003-2007, U+200A, U+2010, U+2012, U+2015, U+2021, U+2025, U+202F-2030, U+203C, U+2047-2049, U+2070-2071, U+2074-2079, U+207D-2089, U+208D-208E, U+2117, U+2120, U+2126, U+212E, U+2153-2154, U+215B-215E, U+2190, U+2192, U+2196-2199, U+2202, U+2206, U+220F, U+2211, U+2219-221A, U+221E, U+222B, U+2248, U+2260, U+2264-2265, U+25A0, U+25B2-25B3, U+25B6-25B7, U+25BC-25BD, U+25C0-25C1, U+25C6, U+25C9-25CA, U+2610-2611, U+266A, U+2713, U+2752, U+2E3A-2E3B, U+FB00-FB04, U+1F12F, U+1F16A-1F16B",
};

const makeWeightFaces = (
  weight: string,
  style: string,
  files: { latin: string; latinExt: string; greek: string; extra: string },
): ExcalidrawFontFaceDescriptor[] => [
  {
    uri: files.extra,
    descriptors: { unicodeRange: SOURCE_SERIF_RANGES.EXTRA, weight, style },
  },
  {
    uri: files.greek,
    descriptors: { unicodeRange: SOURCE_SERIF_RANGES.GREEK, weight, style },
  },
  {
    uri: files.latinExt,
    descriptors: { unicodeRange: SOURCE_SERIF_RANGES.LATIN_EXT, weight, style },
  },
  {
    uri: files.latin,
    descriptors: { unicodeRange: SOURCE_SERIF_RANGES.LATIN, weight, style },
  },
];

export const SourceSerifFontFaces: ExcalidrawFontFaceDescriptor[] = [
  ...makeWeightFaces("400", "normal", {
    latin: SourceSerifLatin400Normal,
    latinExt: SourceSerifLatinExt400Normal,
    greek: SourceSerifGreek400Normal,
    extra: SourceSerifExtra400Normal,
  }),
  ...makeWeightFaces("700", "normal", {
    latin: SourceSerifLatin700Normal,
    latinExt: SourceSerifLatinExt700Normal,
    greek: SourceSerifGreek700Normal,
    extra: SourceSerifExtra700Normal,
  }),
  ...makeWeightFaces("400", "italic", {
    latin: SourceSerifLatin400Italic,
    latinExt: SourceSerifLatinExt400Italic,
    greek: SourceSerifGreek400Italic,
    extra: SourceSerifExtra400Italic,
  }),
  ...makeWeightFaces("700", "italic", {
    latin: SourceSerifLatin700Italic,
    latinExt: SourceSerifLatinExt700Italic,
    greek: SourceSerifGreek700Italic,
    extra: SourceSerifExtra700Italic,
  }),
];
