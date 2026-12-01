export type Tone = 1 | 2 | 3 | 4 | 5;
export type PinyinSyllable = { letters: string; tone: Tone };

const marks: Readonly<Record<string, Tone>> = {
  "\u0304": 1, "\u0301": 2, "\u030c": 3, "\u0300": 4,
};

export function parsePinyinSyllable(input: string): PinyinSyllable | null {
  const prepared = input.trim().toLowerCase().replace(/u:|v/g, "ü").normalize("NFC");
  const number = prepared.match(/[0-5]$/)?.[0];
  const lettersWithMarks = (number ? prepared.slice(0, -1) : prepared).normalize("NFD");
  let tone: Tone | undefined;
  let letters = "";
  for (const character of lettersWithMarks) {
    const mark = marks[character];
    if (!mark) { letters += character; continue; }
    if (tone || !/[aeiou]$/u.test(letters.normalize("NFC").replace(/ü$/u, "u"))) return null;
    tone = mark;
  }
  if (tone && number) return null;
  const base = letters.normalize("NFC");
  if (!/^[a-zü]+$/u.test(base)) return null;
  const writtenTone = number === undefined || number === "0" ? 5 : Number(number) as Tone;
  return { letters: base, tone: tone ?? writtenTone };
}

export function samePinyinSyllable(left: string, right: string) {
  const a = parsePinyinSyllable(left);
  const b = parsePinyinSyllable(right);
  return a !== null && b !== null && a.letters === b.letters && a.tone === b.tone;
}

/** Applies classroom sandhi within a single phrase with no internal pauses. */
export function phraseTones(syllables: readonly PinyinSyllable[]): Tone[] {
  return syllables.map(({ letters, tone }, position) => {
    const next = syllables[position + 1]?.tone;
    if (tone === 3 && next === 3) return 2;
    if (tone === 4 && letters === "bu" && next === 4) return 2;
    if (tone === 1 && letters === "yi") {
      if (next === 4) return 2;
      if (next === 1 || next === 2 || next === 3) return 4;
    }
    return tone;
  });
}
