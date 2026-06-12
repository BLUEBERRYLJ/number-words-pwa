const SMALL_WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen"
];

const TENS_WORDS = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety"
];

const SCALE_WORDS = [
  "",
  "thousand",
  "million",
  "billion",
  "trillion",
  "quadrillion",
  "quintillion",
  "sextillion",
  "septillion",
  "octillion",
  "nonillion",
  "decillion"
];

const SCALE_ABBREVIATIONS = [
  "",
  "K",
  "M",
  "B",
  "T",
  "Qa",
  "Qi",
  "Sx",
  "Sp",
  "Oc",
  "No",
  "Dc"
];

export const MAX_DIGITS = SCALE_WORDS.length * 3;

export function sanitizeDigits(value) {
  return Array.from(value)
    .filter((character) => character >= "0" && character <= "9")
    .join("");
}

export function normalizeDigits(value) {
  const digits = sanitizeDigits(value);

  if (digits.length === 0) {
    return "";
  }

  const trimmed = digits.replace(/^0+/, "");
  return trimmed.length === 0 ? "0" : trimmed;
}

export function convertNumber(value) {
  const digits = normalizeDigits(value);

  if (digits.length === 0) {
    return {
      segments: [],
      errorMessage: null,
      text: ""
    };
  }

  if (digits.length > MAX_DIGITS) {
    return {
      segments: [],
      errorMessage: `Up to ${MAX_DIGITS} digits are supported.`,
      text: ""
    };
  }

  if (digits === "0") {
    const segments = [{ text: "zero", place: 0 }];

    return {
      segments,
      errorMessage: null,
      text: joinSegments(segments)
    };
  }

  const groups = splitIntoThreeDigitGroups(digits);
  const segments = [];

  for (let index = groups.length - 1; index >= 0; index -= 1) {
    const chunkValue = Number.parseInt(groups[index], 10);

    if (chunkValue === 0) {
      continue;
    }

    if (segments.length > 0) {
      segments.push(separator(", "));
    }

    segments.push(...segmentsForChunk(chunkValue, index));
  }

  return {
    segments,
    errorMessage: null,
    text: joinSegments(segments)
  };
}

export function placeAbbreviation(place) {
  if (place < 0) {
    return "";
  }

  const group = Math.floor(place / 3);
  const offset = place % 3;
  const prefix = ["1", "10", "100"][offset];

  if (group >= SCALE_ABBREVIATIONS.length) {
    return prefix;
  }

  return `${prefix}${SCALE_ABBREVIATIONS[group]}`;
}

function splitIntoThreeDigitGroups(digits) {
  let remaining = digits;
  const groups = [];

  while (remaining.length > 0) {
    const start = Math.max(0, remaining.length - 3);
    groups.push(remaining.slice(start));
    remaining = remaining.slice(0, start);
  }

  return groups;
}

function segmentsForChunk(value, scaleIndex) {
  const basePlace = scaleIndex * 3;
  const segments = [];
  const hundreds = Math.floor(value / 100);
  const remainder = value % 100;

  if (hundreds > 0) {
    segments.push({
      text: `${SMALL_WORDS[hundreds]} hundred`,
      place: basePlace + 2
    });

    if (remainder > 0) {
      segments.push(separator(" "));
    }
  }

  if (remainder > 0) {
    if (remainder < 20) {
      segments.push({
        text: SMALL_WORDS[remainder],
        place: remainder < 10 ? basePlace : basePlace + 1
      });
    } else {
      const tens = Math.floor(remainder / 10);
      const ones = remainder % 10;

      segments.push({
        text: TENS_WORDS[tens],
        place: basePlace + 1
      });

      if (ones > 0) {
        segments.push(separator("-"));
        segments.push({
          text: SMALL_WORDS[ones],
          place: basePlace
        });
      }
    }
  }

  if (scaleIndex > 0 && segments.length > 0) {
    const lastSegment = segments[segments.length - 1];
    lastSegment.text = `${lastSegment.text} ${SCALE_WORDS[scaleIndex]}`;
  }

  return segments;
}

function separator(text) {
  return {
    text,
    place: null
  };
}

function joinSegments(segments) {
  return segments.map((segment) => segment.text).join("");
}
