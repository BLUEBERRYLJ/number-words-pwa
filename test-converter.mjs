import assert from "node:assert/strict";
import { convertNumber, sanitizeDigits } from "./converter.js";

function expect(input, expected) {
  assert.equal(convertNumber(input).text, expected);
}

expect("", "");
expect("0", "zero");
expect("0000", "zero");
expect("7", "seven");
expect("10", "ten");
expect("21", "twenty-one");
expect("105", "one hundred five");
expect("384958", "three hundred eighty-four thousand, nine hundred fifty-eight");
expect("1000000", "one million");
expect(
  "1234567890",
  "one billion, two hundred thirty-four million, five hundred sixty-seven thousand, eight hundred ninety"
);

assert.equal(sanitizeDigits("12,ab34"), "1234");
console.log("PWA converter smoke tests passed");
