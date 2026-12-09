// Builds the user journey's translation files: src/assets/i18n/<code>.json, one per language (see user-i18n.ts).
//
//   node tools/i18n/build.js
//
// Input (this folder):
//   en.txt      the English texts, one per line (the keys)
//   <code>.txt  the translation of every English line, in the same order (de.txt, ar.txt, …)
// Lines starting with # and empty lines are skipped in all files.
// Added for every language from the browser's own locale data (Intl): country names, language names, weekdays and
// the month dates the app shows ("Dec 9, 2026", "December 2026", "Dec 9 earnings").
//
// The script stops with an error if a language file has a different number of lines than en.txt or a line whose
// placeholders ({0}, {1}, {s}) or numbers differ from the English line, so a missing or shifted line is caught.
const fs = require('fs');
const path = require('path');

const here = __dirname;
const outDir = path.join(here, '../../src/assets/i18n');
const readLines = (file) => fs.readFileSync(file, 'utf8').split('\n')
  .map((line) => line.replace(/\r$/, ''))
  .filter((line) => line.trim() && !line.startsWith('#'));

// The app's country and language lists (the same data the app loads).
global.window = global;
require(path.join(here, '../../src/user-data/halo-data.js'));
const { countries, langs } = global.HALO_DATA;

// Section headers ("# ---- Home ----") and the number of texts in each section, to point at a missing or extra line.
const sections = (file) => {
  const counts = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (line.startsWith('# ----')) counts.push({ name: line.trim(), texts: 0 });
    else if (line.trim() && !line.startsWith('#') && counts.length) counts[counts.length - 1].texts++;
  }
  return counts;
};
const english = readLines(path.join(here, 'en.txt'));
const englishSections = sections(path.join(here, 'en.txt'));
const duplicates = english.filter((key, index) => english.indexOf(key) !== index);
if (duplicates.length) throw new Error('en.txt has duplicate lines: ' + duplicates.join(' | '));

const placeholders = (text) => [...text.matchAll(/\{(?:[st]|\d+)\}/g)].map((match) => match[0]).sort().join(',');
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// A date written in the language, with the day and year as placeholders: e.g. German "{0}. Dez. {1}".
function datePattern(locale, month, options, slots) {
  const parts = new Intl.DateTimeFormat(locale, options).formatToParts(new Date(2026, month, 9));
  return parts.map((part) => (part.type in slots ? slots[part.type] : part.value)).join('');
}

// Right-to-left languages: a number with its unit or range ("{0} USDT", "{1}% ~ {2}%", "{0}/{1}") is kept together
// left to right inside the sentence (Unicode isolate marks), otherwise it shows as "USDT 70".
const RIGHT_TO_LEFT = ['ar', 'fa'];
const NUMBER_RUN = /\$?\{\d+\}%?(?:\s?[~–\-\/:+]?\s?(?:\$?\{\d+\}%?|[A-Z][A-Z0-9]{1,6}\b))*/g;
const isolateNumbers = (text) => text.replace(NUMBER_RUN, (run) => (/\s|\//.test(run) ? '⁦' + run + '⁩' : run));

let built = 0;
for (const { code } of langs) {
  if (code === 'en') continue;
  const file = path.join(here, code + '.txt');
  if (!fs.existsSync(file)) { console.log('skip ' + code + ' (no ' + code + '.txt yet)'); continue; }
  const lines = readLines(file);
  sections(file).forEach((section, index) => {
    const expected = englishSections[index];
    if (!expected || section.name !== expected.name || section.texts !== expected.texts) {
      throw new Error(code + '.txt section ' + section.name + ' has ' + section.texts + ' texts; en.txt: '
        + (expected ? expected.name + ' has ' + expected.texts : 'no such section'));
    }
  });
  if (lines.length !== english.length) {
    throw new Error(code + '.txt has ' + lines.length + ' lines, en.txt has ' + english.length);
  }
  const dictionary = {};
  english.forEach((key, index) => {
    const translation = lines[index].trim();
    if (placeholders(key) !== placeholders(translation)) {
      throw new Error(code + '.txt line ' + (index + 1) + ': placeholders differ\n  en: ' + key + '\n  ' + code + ': ' + translation);
    }
    dictionary[key] = RIGHT_TO_LEFT.includes(code) ? isolateNumbers(translation) : translation;
  });

  // Locale data. Gregorian calendar and Latin digits, like the app's own dates and numbers.
  const locale = code + '-u-ca-gregory-nu-latn';
  const regionNames = new Intl.DisplayNames([code], { type: 'region' });
  const languageNames = new Intl.DisplayNames([code], { type: 'language' });
  for (const country of countries) {
    const name = regionNames.of(country.iso.toUpperCase());
    if (name && name !== country.iso.toUpperCase()) dictionary[country.name] = name;
  }
  // The language list shows each language's own name and its name in the chosen language. "English" is both the own
  // name and the key, so it is left as it is (people looking for English find it).
  for (const language of langs) if (language.code !== 'en') dictionary[language.en] = languageNames.of(language.code) || language.en;
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' });
  WEEKDAYS.forEach((day, index) => { dictionary[day] = weekday.format(new Date(2026, 1, 1 + index)); }); // 1 Feb 2026 is a Sunday
  const earnings = dictionary['{0} earnings'];
  MONTHS_SHORT.forEach((short, month) => {
    const dayMonthYear = datePattern(locale, month, { month: 'short', day: 'numeric', year: 'numeric' }, { day: '{0}', year: '{1}' });
    dictionary[short + ' {0}, {1}'] = dayMonthYear;                                  // bills: "Dec 9, 2026"
    dictionary[short + ' {0}, {1} | {2}:{3}:{4}'] = dayMonthYear + ' | {2}:{3}:{4}'; // order logs: "Dec 9, 2026 | 14:05:06"
    const dayMonth = datePattern(locale, month, { month: 'short', day: 'numeric' }, { day: '{0}' });
    dictionary[short + ' {0} earnings'] = earnings.replace('{0}', dayMonth);           // income calendar: "Dec 9 earnings"
    dictionary[short] = new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2026, month, 9));
    dictionary[MONTHS_LONG[month] + ' {0}'] = datePattern(locale, month, { month: 'long', year: 'numeric' }, { year: '{0}' }); // "December 2026"
  });

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, code + '.json'), JSON.stringify(dictionary, null, 1) + '\n');
  built++;
}
console.log('built ' + built + ' language file(s) from ' + english.length + ' texts');
