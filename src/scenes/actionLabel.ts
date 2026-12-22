/** Keep the words alongside the symbols, including on fonts with limited glyph coverage. */
const icons: Record<string, string> = {
  Attack: '⚔', 'End Turn': '▶', 'Next day': '▶', Wait: '◷', Camp: '△', Craft: '⚒',
  'Return home': '⌂', Exchange: '⇄', Back: '←', Leave: '←', Close: '×', Cancel: '×',
  Next: '→', Prev: '←', Add: '+', Dismiss: '−', Recruit: '+', Build: '⚒',
  Party: '♟', Rename: '✎', Buy: '↓', Sell: '↑', Equip: '✓', Continue: '▶',
}

export function actionLabel(label: string): string {
  return Object.hasOwn(icons, label) ? `${icons[label]}  ${label}` : label
}
