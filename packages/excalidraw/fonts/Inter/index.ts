import { type ExcalidrawFontFaceDescriptor } from "../Fonts";

import InterLatin400Normal from "./inter-latin-400-normal.woff2";
import InterLatinExt400Normal from "./inter-latin-ext-400-normal.woff2";
import InterGreek400Normal from "./inter-greek-400-normal.woff2";
import InterExtra400Normal from "./inter-extra-400-normal.woff2";

import InterLatin600Normal from "./inter-latin-600-normal.woff2";
import InterLatinExt600Normal from "./inter-latin-ext-600-normal.woff2";
import InterGreek600Normal from "./inter-greek-600-normal.woff2";
import InterExtra600Normal from "./inter-extra-600-normal.woff2";

import InterLatin700Normal from "./inter-latin-700-normal.woff2";
import InterLatinExt700Normal from "./inter-latin-ext-700-normal.woff2";
import InterGreek700Normal from "./inter-greek-700-normal.woff2";
import InterExtra700Normal from "./inter-extra-700-normal.woff2";

import InterLatin400Italic from "./inter-latin-400-italic.woff2";
import InterLatinExt400Italic from "./inter-latin-ext-400-italic.woff2";
import InterGreek400Italic from "./inter-greek-400-italic.woff2";
import InterExtra400Italic from "./inter-extra-400-italic.woff2";

import InterLatin700Italic from "./inter-latin-700-italic.woff2";
import InterLatinExt700Italic from "./inter-latin-ext-700-italic.woff2";
import InterGreek700Italic from "./inter-greek-700-italic.woff2";
import InterExtra700Italic from "./inter-extra-700-italic.woff2";

const INTER_RANGES = {
  LATIN:
    "U+0, U+20-7E, U+A0-AC, U+AE-FF, U+131, U+152-153, U+2BB-2BC, U+2C6, U+2DA, U+2DC, U+300-301, U+303-304, U+308-309, U+323, U+2002, U+2009, U+200B, U+2013-2014, U+2018-201A, U+201C-201E, U+2022, U+2026, U+2032-2033, U+2039-203A, U+2044, U+20AC, U+2122, U+2191, U+2193, U+2212, U+FEFF",
  LATIN_EXT:
    "U+0, U+20, U+A0, U+100-130, U+132-148, U+14A-151, U+154-1C3, U+1C5-254, U+256-27B, U+27E-284, U+286-290, U+292-2A4, U+2A6-2BA, U+2BC-2C5, U+2C7-2CC, U+2CE-2D7, U+2DD-301, U+303-304, U+308-309, U+323, U+1D00, U+1D0D, U+1D1B, U+1D43, U+1D47-1D49, U+1D4D, U+1D4F-1D50, U+1D52, U+1D56-1D58, U+1D5B, U+1D62-1D65, U+1D9C, U+1DA0, U+1DBB, U+1DBF, U+1E00-1E9B, U+1E9D-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20AF, U+20B1-20B5, U+20B8-20BA, U+20BC-20BF, U+2113, U+2C7C, U+2C7F, U+A7FF",
  GREEK:
    "U+0, U+20, U+A0, U+374-376, U+37A-37F, U+384-38A, U+38C, U+38E-3A1, U+3A3-3D7, U+3DC-3DD, U+3F0-3F6, U+3F9-3FA, U+3FC-3FF",
  EXTRA:
    "U+2CD, U+2D8-2D9, U+2DB, U+302, U+306-307, U+30A, U+30C, U+30F, U+313, U+315, U+31B, U+326-328, U+32C, U+337-338, U+342-343, U+346-36F, U+E3F, U+1DC0-1DF5, U+1DFC-1DFF, U+2000-2001, U+2003-2008, U+200A, U+2010-2012, U+2015-2017, U+201B, U+201F, U+2021, U+2023-2025, U+2027, U+202F-2031, U+2034-2038, U+203B-2043, U+2045-2055, U+2057, U+205F, U+2070-2071, U+2074-208E, U+2090-209C, U+20DB-20DE, U+20E8, U+20F0, U+2100-2101, U+2103, U+2105-2106, U+2109, U+2117, U+211E-2121, U+2126, U+212A-212B, U+212E, U+2132, U+213B, U+214D, U+2150-217F, U+2183-2186, U+2189, U+2190, U+2192, U+2194-2199, U+21A9-21AA, U+21B0-21B1, U+21B3-21B5, U+21BA-21BB, U+21D0, U+21D2, U+21D4, U+21DE-21DF, U+21E4-21E5, U+21E7, U+21EA, U+2202, U+2205-2206, U+220F, U+2211, U+221A, U+221E, U+222B, U+2236, U+2248, U+2260, U+2264-2265, U+2295-2298, U+2303-2305, U+2318, U+2325-2327, U+232B, U+2380, U+2387, U+238B, U+23CE-23CF, U+2423, U+2460-2468, U+24B6-24CF, U+24EA, U+25A0-25A2, U+25AA, U+25B2-25B3, U+25B6-25B7, U+25BA-25BD, U+25C0-25C1, U+25C4-25C7, U+25CA-25CB, U+25CF, U+25E6, U+25EF, U+2600, U+2605-2606, U+263C, U+2661, U+2665, U+26A0, U+2713, U+2717, U+2756, U+2764, U+2780-2788, U+27EF, U+27F5-27FA, U+2913, U+2A38, U+2B06, U+2B12-2B13, U+2B1C, U+2B24, U+2E18, U+A92E, U+F6C3, U+1F12F-1F149, U+1F16A-1F16B, U+1F850, U+1F852",
};

const makeWeightFaces = (
  weight: string,
  style: string,
  files: { latin: string; latinExt: string; greek: string; extra: string },
): ExcalidrawFontFaceDescriptor[] => [
  {
    uri: files.extra,
    descriptors: { unicodeRange: INTER_RANGES.EXTRA, weight, style },
  },
  {
    uri: files.greek,
    descriptors: { unicodeRange: INTER_RANGES.GREEK, weight, style },
  },
  {
    uri: files.latinExt,
    descriptors: { unicodeRange: INTER_RANGES.LATIN_EXT, weight, style },
  },
  {
    uri: files.latin,
    descriptors: { unicodeRange: INTER_RANGES.LATIN, weight, style },
  },
];

export const InterFontFaces: ExcalidrawFontFaceDescriptor[] = [
  ...makeWeightFaces("400", "normal", {
    latin: InterLatin400Normal,
    latinExt: InterLatinExt400Normal,
    greek: InterGreek400Normal,
    extra: InterExtra400Normal,
  }),
  ...makeWeightFaces("600", "normal", {
    latin: InterLatin600Normal,
    latinExt: InterLatinExt600Normal,
    greek: InterGreek600Normal,
    extra: InterExtra600Normal,
  }),
  ...makeWeightFaces("700", "normal", {
    latin: InterLatin700Normal,
    latinExt: InterLatinExt700Normal,
    greek: InterGreek700Normal,
    extra: InterExtra700Normal,
  }),
  ...makeWeightFaces("400", "italic", {
    latin: InterLatin400Italic,
    latinExt: InterLatinExt400Italic,
    greek: InterGreek400Italic,
    extra: InterExtra400Italic,
  }),
  ...makeWeightFaces("700", "italic", {
    latin: InterLatin700Italic,
    latinExt: InterLatinExt700Italic,
    greek: InterGreek700Italic,
    extra: InterExtra700Italic,
  }),
];
