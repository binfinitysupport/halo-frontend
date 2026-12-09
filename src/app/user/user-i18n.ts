// Languages for the user journey (not the admin).
//
// The user app's text is written in English (the generated template and logic). When the user picks another language,
// PageTranslator swaps the English text on the page for the translation, and keeps doing so as the screens change.
// It works on the page itself, so every screen, sheet, popup and toast is covered without changing the generated code.
//
// Translations: src/assets/i18n/<code>.json, one file per language, loaded when the language is picked. Each file maps
// the English text to its translation:
//   "Deposit": "Einzahlen"                                    exact text
//   "You have {0} active Strategy": "Sie haben {0} aktive …"  {0}, {1}, … stand for numbers, plan names and server names
//                                                              in the order they appear; the translation can move them
//   "Language set to {s}": "Sprache: {s}"                     {s} stands for any text (shown as it is)
// Text that is not in the file is shown in English. Backend text (banners, descriptions, API messages) is shown as sent.
// Arabic and Persian are written right to left, so the screens are mirrored for them (dir="rtl").
//
// The chosen language is kept in localStorage ("halo.lang"); it is a display preference, so logging out keeps it.

export const LANGUAGE_STORAGE_KEY = 'halo.lang';
const RIGHT_TO_LEFT = ['ar', 'fa'];

// Words kept as they are inside translated sentences (they become {0}, {1}, … in the keys, like numbers):
// plan names (BI Core … BI Ace), the B0–B4 level names and server names (GS-0, SS-1, QS-2).
const NAME_TOKENS = ['BI Core', 'BI Prime', 'BI Elite', 'BI Apex', 'BI Ace'];
// Numbers: "5,200.00" is one number (in "Oct 22, 2026" the comma is text); a sign belongs to the number unless it
// follows a word or number ("+2.84% today" → "{0}% today" with "+2.84", but "5-30 minutes" → "{0}-{1} minutes").
const TOKEN_PATTERN = new RegExp(
  '(' + NAME_TOKENS.map(escapeRegExp).join('|') + '|\\b[A-Z]{2}-\\d\\b|\\bB\\d\\b'
  + '|(?:(?<![\\w.])[+\\-−])?\\d+(?:,\\d{3})*(?:\\.\\d+)?)',
  'g'
);
// Attributes whose text the user reads.
const TRANSLATED_ATTRIBUTES = ['placeholder'];

// Right to left: the page's flex rows and text flow follow dir="rtl" by themselves. What the CSS direction does not
// mirror is the screens' inline positions (decorations placed with left/right, margins, paddings, alignment), so
// those are swapped on each element (mirrorStyle). Kept left to right: horizontal scrollers and marquees (their code
// counts scrollLeft from the left), and rows that only hold a number ("$5,200" + ".00").
const RTL_STYLE_ID = 'halo-rtl-style';
const RTL_CSS = `
app-user[dir=rtl] [style*="overflow-x:auto"], app-user[dir=rtl] [style*="hMarq"] { direction: ltr; }
app-user[dir=rtl] [style*="overflow-x:auto"] > *, app-user[dir=rtl] [style*="hMarq"] > * { direction: rtl; }
${['M15 5l-7 7 7 7', 'M15 6l-6 6 6 6', 'M5 12h14M13 6l6 6-6 6', 'M7 17L17 7M8 7h9v9'] /* back, forward, open arrows */
    .map((d) => `app-user[dir=rtl] svg:has(> path[d="${d}"])`).join(',\n')} { transform: scaleX(-1); }
`;
// Longer texts in other languages. Home's Withdraw / Order logs / Refer friends cards are 146px high with the open
// arrow pinned 14px above their bottom: a title on two lines and a subtitle on three ran under that arrow. The bottom
// padding keeps the arrow's room in the card's height and the rows grow only when the text needs it (English fits in
// 146px, so it looks unchanged). One long word ("Auftragsprotokoll") is hyphenated instead of cut off at the edge.
// Plans: the upgrade-condition title and the benefit labels take a second line instead of "…" (the range
// "(0 ~ 230)" would be cut in Bulgarian, Greek and Georgian).
const FIT_STYLE_ID = 'halo-i18n-fit-style';
const FIT_CSS = `
app-user[lang]:not([lang=en]) div[style*="repeat(3,146px)"] { grid-template-rows: repeat(3, minmax(146px, auto)) !important; }
app-user[lang]:not([lang=en]) div[style*="repeat(3,146px)"] > div { padding-bottom: 48px !important; }
app-user[lang]:not([lang=en]) div[style*="repeat(3,146px)"] > div > div { hyphens: auto; overflow-wrap: anywhere; }
app-user[lang]:not([lang=en]) div[style*="letter-spacing: -.3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis"],
app-user[lang]:not([lang=en]) div[style*="letter-spacing:-.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"],
app-user[lang]:not([lang=en]) div[style*="rgba(255,255,255,.75); white-space: nowrap; overflow: hidden; text-overflow: ellipsis"],
app-user[lang]:not([lang=en]) div[style*="rgba(255,255,255,.75);white-space:nowrap;overflow:hidden;text-overflow:ellipsis"] { white-space: normal !important; }
`;
const SIGN_ONLY = /^⁦?[+\-−$€~]+$/;
// The source text right before a text node in the same line: "+" in `+<span>38.42 USDT</span>`.
function textBefore(node: Text): string {
  const before = node.previousSibling ?? (node.parentElement?.firstChild === node ? node.parentElement.previousSibling : null);
  return before?.nodeType === Node.TEXT_NODE ? (before as Text).data.trim() : '';
}
// Digits, signs and codes like USDT (and the isolate marks this file puts around numbers).
const NUMBER_ONLY = /^[\s\d$€.,%+\-−~/:()*A-Z⁦⁩]*\d[\s\d$€.,%+\-−~/:()*A-Z⁦⁩]*$/;

interface Pattern { regex: RegExp; key: string; names: string[]; } // names: the key's placeholders in order ("s", "0", …)
interface Applied { source: string; shown: string; } // a node's English text and what is shown now

export class PageTranslator {
  private root: HTMLElement | null = null;
  private language = 'en';
  private dictionary: Record<string, string> = {};
  private patterns: Pattern[] = [];
  private observer: MutationObserver | null = null;
  private textState = new WeakMap<Text, Applied>();
  private attributeState = new WeakMap<Element, Record<string, Applied>>();
  // Right to left: an element's own style, the mirrored one shown, and the properties added to it (number boxes).
  private styleState = new WeakMap<Element, Applied & { added?: string }>();
  private rightToLeft = false;
  private loading: Promise<void> | null = null;
  private wanted = 'en';
  // Development helper: the English texts seen on the page that have no translation (window.haloMissingText()).
  private missing = new Set<string>();

  get current(): string { return this.wanted; }

  attach(root: HTMLElement): void {
    this.root = root;
    (window as any).haloMissingText = () => [...this.missing].sort();
  }

  detach(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.root = null;
  }

  // Shows the page in the language with this code ("en", "de", "ar", …). English needs no file.
  use(code: string): Promise<void> {
    this.wanted = code;
    try { localStorage.setItem(LANGUAGE_STORAGE_KEY, code); } catch { /* storage blocked: not remembered */ }
    this.loading = (code === 'en' ? Promise.resolve({}) : loadDictionary(code))
      .then((dictionary) => {
        if (this.wanted !== code) return; // the user picked another language meanwhile
        this.language = code;
        this.setDictionary(dictionary);
        this.applyDirection();
        this.translateAll();
      })
      .catch(() => {
        // The file could not be loaded (offline): stay in the language shown now.
        if (this.wanted === code) this.wanted = this.language;
      });
    return this.loading;
  }

  // Translates one English text (used for text set outside the page, e.g. a confirm dialog).
  translate(text: string): string {
    return this.language === 'en' ? text : this.lookup(text) ?? text;
  }

  private setDictionary(dictionary: Record<string, string>): void {
    this.dictionary = dictionary;
    this.patterns = Object.keys(dictionary)
      .filter((key) => key.includes('{s}'))
      .map((key) => ({
        key,
        names: [...key.matchAll(/\{([st]|\d+)\}/g)].map((match) => match[1]), // {s} and {t}: two texts in one key
        regex: new RegExp('^' + escapeRegExp(key).replace(/\\\{(?:[st]|\d+)\\\}/g, '(.+?)') + '$'),
      }));
    this.missing.clear();
  }

  private applyDirection(): void {
    if (!this.root) return;
    this.rightToLeft = RIGHT_TO_LEFT.includes(this.language);
    if (this.rightToLeft) {
      this.root.setAttribute('dir', 'rtl');
      if (!document.getElementById(RTL_STYLE_ID)) {
        const style = document.createElement('style');
        style.id = RTL_STYLE_ID;
        style.textContent = RTL_CSS;
        document.head.appendChild(style);
      }
    } else this.root.removeAttribute('dir');
    this.root.setAttribute('lang', this.language);
    if (this.language !== 'en' && !document.getElementById(FIT_STYLE_ID)) {
      const style = document.createElement('style');
      style.id = FIT_STYLE_ID;
      style.textContent = FIT_CSS;
      document.head.appendChild(style);
    }
  }

  // Translates (or, back in English, restores) everything on the page, then follows the page's changes.
  private translateAll(): void {
    if (!this.root) return;
    this.observer?.disconnect();
    this.translateTree(this.root);
    if (this.language === 'en') { this.observer = null; return; } // English: nothing to follow (no cost)
    this.observer = new MutationObserver((mutations) => this.onMutations(mutations));
    this.observer.observe(this.root, {
      subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: this.rightToLeft ? [...TRANSLATED_ATTRIBUTES, 'style'] : TRANSLATED_ATTRIBUTES,
    });
  }

  private onMutations(mutations: MutationRecord[]): void {
    for (const mutation of mutations) {
      if (mutation.type === 'characterData') this.translateTextNode(mutation.target as Text);
      else if (mutation.attributeName === 'style') this.mirrorStyle(mutation.target as Element);
      else if (mutation.type === 'attributes') this.translateAttribute(mutation.target as Element, mutation.attributeName!);
      else mutation.addedNodes.forEach((node) => this.translateTree(node));
    }
    this.observer?.takeRecords(); // our own changes above need no second pass
  }

  private translateTree(node: Node): void {
    if (node.nodeType === Node.TEXT_NODE) return this.translateTextNode(node as Text);
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    this.translateElement(node as Element);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let child = walker.nextNode(); child; child = walker.nextNode()) {
      if (child.nodeType === Node.TEXT_NODE) this.translateTextNode(child as Text);
      else this.translateElement(child as Element);
    }
  }

  private translateElement(element: Element): void {
    this.mirrorStyle(element); // layout: also inside [translate="no"]
    if (isExcluded(element)) return;
    for (const name of TRANSLATED_ATTRIBUTES) if (element.hasAttribute(name)) this.translateAttribute(element, name);
  }

  // Right to left: shows the element's inline style mirrored. Back in a left-to-right language: its own style again.
  private mirrorStyle(element: Element): void {
    const state = this.styleState.get(element);
    if (!this.rightToLeft && !state) return;
    const value = element.getAttribute('style') ?? '';
    if (!this.rightToLeft) {
      if (state && value === state.shown) setStyle(element, state.source);
      this.styleState.delete(element);
      return;
    }
    if (state && value === state.shown) return;
    let source = value;
    // The page changed another property of a style shown mirrored (an Angular [style.x] binding): it is still mirrored.
    if (state && sideSignature(value) === sideSignature(state.shown) && sideSignature(value) !== sideSignature(state.source)) {
      source = mirrorCss(withoutProperties(value, state.added));
    }
    let shown = mirrorCss(source);
    // Only inside a right-to-left box: a number row or a scroller (left to right) keeps its children's positions.
    if (shown !== source && element.parentElement && getComputedStyle(element.parentElement).direction !== 'rtl') shown = source;
    const added = numberBoxStyle(element);
    if (added) shown = [withoutProperties(shown, added), added].filter(Boolean).join(';');
    if (shown !== value) setStyle(element, shown);
    this.styleState.set(element, { source, shown: element.getAttribute('style') ?? '', added });
  }

  private translateTextNode(node: Text): void {
    const parent = node.parentElement;
    if (!parent || parent.closest('[translate="no"], script, style, svg')) return;
    const value = node.data;
    let state = this.textState.get(node);
    // The page wrote new English text into this node (or we never saw it): that is its source from now on.
    if (!state || value !== state.shown) state = { source: value, shown: value };
    let shown = this.render(state.source);
    if (this.rightToLeft && NUMBER_ONLY.test(state.source.trim()) && SIGN_ONLY.test(textBefore(node))) shown += '⁩';
    if (shown !== value) node.data = shown;
    this.textState.set(node, { source: state.source, shown });
  }

  private translateAttribute(element: Element, name: string): void {
    if (isExcluded(element)) return;
    const value = element.getAttribute(name) ?? '';
    const states = this.attributeState.get(element) ?? {};
    let state = states[name];
    if (!state || value !== state.shown) state = { source: value, shown: value };
    const shown = this.render(state.source);
    if (shown !== value) element.setAttribute(name, shown);
    states[name] = { source: state.source, shown };
    this.attributeState.set(element, states);
  }

  // The text to show for an English source text, keeping its surrounding spaces.
  private render(source: string): string {
    if (this.language === 'en') return source;
    const text = source.trim();
    // Right to left: a number keeps its sign and unit in place ("+38.42 USDT", not "USDT 38.42+"). A sign written
    // before the number's own text ("+" then "38.42 USDT") opens the isolate that the number closes (translateTextNode).
    if (this.rightToLeft && NUMBER_ONLY.test(text)) return source.replace(text, () => '⁦' + text + '⁩');
    if (this.rightToLeft && SIGN_ONLY.test(text)) return source.replace(text, () => '⁦' + text);
    if (!text || !/[A-Za-z]/.test(text)) return source;
    const translated = this.lookup(text);
    if (translated === null) { this.missing.add(normalize(text.replace(/\s+/g, ' ')).key); return source; }
    return source.replace(text, () => translated);
  }

  private lookup(raw: string): string | null {
    const text = raw.replace(/\s+/g, ' '); // keys use single spaces (the template has non-breaking spaces and line breaks)
    const exact = this.dictionary[text];
    if (exact !== undefined) return exact;
    const { key, values } = normalize(text);
    const withValues = this.dictionary[key];
    if (withValues !== undefined) {
      // Right to left: a signed number keeps its sign in front ("+2.84%", not "2.84%+").
      const isolate = (value: string) => (this.rightToLeft && /^[+\-−]/.test(value) ? '⁦' + value + '⁩' : value);
      return fill(withValues, values.map(isolate));
    }
    for (const pattern of this.patterns) {
      const match = pattern.regex.exec(text);
      if (!match) continue;
      const captured: Record<string, string> = {};
      // {s} text is translated too when it is a known text ("Language set to German" → "Sprache: Deutsch").
      pattern.names.forEach((name, index) => {
        const value = match[index + 1];
        captured[name] = name === 's' || name === 't' ? this.dictionary[value] ?? value : value;
      });
      return this.dictionary[pattern.key].replace(/\{([st]|\d+)\}/g, (placeholder, name) => captured[name] ?? placeholder);
    }
    return null;
  }
}

// "You have 2 active Strategy" → key "You have {0} active Strategy", values ["2"].
function normalize(text: string): { key: string; values: string[] } {
  const values: string[] = [];
  const key = text.replace(TOKEN_PATTERN, (token) => '{' + (values.push(token) - 1) + '}');
  return { key, values };
}

function fill(translation: string, values: string[]): string {
  return translation.replace(/\{(\d+)\}/g, (placeholder, index) => values[Number(index)] ?? placeholder);
}

// ---- Right-to-left mirroring of inline styles ("left:22px;margin-right:4px" → "right:22px;margin-left:4px") ----

function setStyle(element: Element, css: string): void {
  if (css) element.setAttribute('style', css);
  else element.removeAttribute('style');
}

const declarations = (css: string): [string, string][] => css.split(';')
  .map((part) => part.trim())
  .filter(Boolean)
  .map((part) => {
    const colon = part.indexOf(':');
    return [part.slice(0, colon).trim(), part.slice(colon + 1).trim()] as [string, string];
  });

const SIDE_PROPERTIES = /left|right|^(inset|margin|padding|border-radius|text-align|float|transform)$/;
// The style's horizontal part: what mirroring changes.
function sideSignature(css: string): string {
  return declarations(css).filter(([name]) => SIDE_PROPERTIES.test(name)).map((d) => d.join(':')).join(';');
}

// The style without the properties named in `added` ("direction:ltr;text-align:right").
function withoutProperties(css: string, added = ''): string {
  const names = declarations(added).map(([name]) => name);
  return declarations(css).filter(([name]) => !names.includes(name)).map((d) => d.join(':')).join(';');
}

// Mirrors a style left to right. Mirroring twice gives the same style back.
function mirrorCss(css: string): string {
  if (!/left|right|inset|margin|padding|radius|translate/.test(css)) return css;
  return declarations(css).map(([name, value]) => {
    const swapSides = (text: string) => text.replace(/left|right/g, (side) => (side === 'left' ? 'right' : 'left'));
    let mirroredName = swapSides(name);
    let mirroredValue = value;
    const parts = value.split(/\s+(?![^(]*\))/); // space-separated values, not inside calc(…)
    if (['inset', 'margin', 'padding', 'border-width', 'border-color', 'border-style'].includes(name) && parts.length === 4) {
      mirroredValue = [parts[0], parts[3], parts[2], parts[1]].join(' '); // top right bottom left → top left bottom right
    } else if (name === 'border-radius' && !value.includes('/')) {
      const [a, b = a, c = a, d = b] = parts; // top-left top-right bottom-right bottom-left
      mirroredValue = parts.length === 1 ? value : [b, a, d, c].join(' ');
    } else if (name === 'text-align' || name === 'float') {
      mirroredValue = swapSides(value);
    } else if (name === 'transform') {
      // translateX(-50%) → translateX(50%), translate(-50%, 0) → translate(50%, 0)
      mirroredValue = value.replace(/(translateX\(|translate\(|translate3d\()\s*(-?)([^,)\s]+)/g,
        (_match, fn, minus, amount) => fn + (/^0([a-z%]*)$/.test(amount) ? amount : (minus ? '' : '-') + amount));
    }
    if (name === 'transition') mirroredName = name; // "left .3s" in a transition list stays valid either way
    return mirroredName + ':' + (name === 'transition' ? swapSides(value) : mirroredValue);
  }).join(';');
}

// A box that only shows a number made of several pieces ("$5,200" + ".00", "+" + "38.42 USDT") is laid out left to
// right, so the pieces stay in order; it keeps its place (right-aligned, as the rest of the screen).
const isNumberText = (element: Element | null) => {
  const text = element?.textContent ?? '';
  return text.length < 40 && NUMBER_ONLY.test(text);
};
function numberBoxStyle(element: Element): string {
  if (!element.firstChild || element.firstChild === element.lastChild && element.firstChild.nodeType === Node.TEXT_NODE) return '';
  if (element.closest('svg') || !isNumberText(element) || isNumberText(element.parentElement)) return '';
  const computed = getComputedStyle(element);
  let css = 'direction:ltr';
  if (computed.textAlign === 'start') css += ';text-align:right';
  else if (computed.textAlign === 'end') css += ';text-align:left';
  if (computed.display.includes('flex') && computed.flexDirection.startsWith('row')) {
    if (['normal', 'start', 'flex-start'].includes(computed.justifyContent)) css += ';justify-content:flex-end';
    else if (['end', 'flex-end'].includes(computed.justifyContent)) css += ';justify-content:flex-start';
  }
  return css;
}

function isExcluded(element: Element): boolean {
  return element.closest('[translate="no"]') !== null || element.tagName === 'SCRIPT' || element.tagName === 'STYLE';
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const dictionaries = new Map<string, Promise<Record<string, string>>>();
function loadDictionary(code: string): Promise<Record<string, string>> {
  let dictionary = dictionaries.get(code);
  if (!dictionary) {
    dictionary = fetch('/assets/i18n/' + code + '.json').then((response) => {
      if (!response.ok) throw new Error('No translation for ' + code);
      return response.json();
    });
    dictionary.catch(() => dictionaries.delete(code));
    dictionaries.set(code, dictionary);
  }
  return dictionary;
}

// The language saved last time, or English.
export function savedLanguage(): string {
  try { return localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'en'; } catch { return 'en'; }
}
