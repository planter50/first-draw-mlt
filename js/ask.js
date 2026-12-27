// A clue in front of its question: '#. Which one?' The clue gets a full stop unless it ends a sentence already
export const ask = (stem, c) => /^#[.:]? /.test(stem) ? (/^#:/.test(stem) ? c.replace(/\.$/, '') + ':' : /[.?!]$/.test(c) ? c : c + '.') + ' ' + stem.replace(/^#[.:]? /, '') : stem.replace('#', c);
