// fish-data.js
// Tabela de peixes por tema. Pura estrutura de dados — sem lógica de jogo aqui.
// Para adicionar um novo tema, basta criar uma nova chave em FISH_BY_THEME.

const FISH_BY_THEME = {
  medieval: [
    { id: 'trout',      name: 'Truta',         color: '#c0772a', rarity: 'comum',     weight: 60, sellPrice: 5,  xp: 5 },
    { id: 'catfish',    name: 'Bagre',         color: '#6b4c8a', rarity: 'incomum',   weight: 30, sellPrice: 12, xp: 10 },
    { id: 'goldcarp',   name: 'Carpa Dourada', color: '#f5c518', rarity: 'raro',       weight: 9,  sellPrice: 35, xp: 25 },
    { id: 'kingfish',   name: 'Peixe-Rei',     color: '#e84393', rarity: 'lendario',   weight: 1,  sellPrice: 120, xp: 80 },
  ],
  // Temas futuros: adicionar 'futuristic' e 'oriental' aqui, mesma estrutura.
};

const RARITY_LABELS = {
  comum: 'Comum',
  incomum: 'Incomum',
  raro: 'Raro',
  lendario: 'Lendário',
};

function pickFishForTheme(theme) {
  const list = FISH_BY_THEME[theme] || FISH_BY_THEME.medieval;
  const totalWeight = list.reduce((sum, f) => sum + f.weight, 0);
  let r = Math.random() * totalWeight;
  for (const fish of list) {
    if (r < fish.weight) return fish;
    r -= fish.weight;
  }
  return list[0];
}

// Exposed globally for other game modules (no module bundler in this phase)
window.FISH_BY_THEME = FISH_BY_THEME;
window.RARITY_LABELS = RARITY_LABELS;
window.pickFishForTheme = pickFishForTheme;
