// fish-data.js
// Tabela de peixes por tema. Pura estrutura de dados — sem lógica de jogo aqui.
// Para adicionar um novo tema, basta criar uma nova chave em FISH_BY_THEME.

const FISH_BY_THEME = {
  medieval: [
    {
      id: 'trout', name: 'Truta', color: '#c0772a',
      rarity: 'comum', weight: 60, sellPrice: 5, xp: 5,
      weightRange: [0.5, 2.0], // kg
      baitId: 'bait_worm',
    },
    {
      id: 'catfish', name: 'Bagre', color: '#6b4c8a',
      rarity: 'incomum', weight: 30, sellPrice: 12, xp: 10,
      weightRange: [1.0, 4.5],
      baitId: 'bait_grub',
    },
    {
      id: 'goldcarp', name: 'Carpa Dourada', color: '#f5c518',
      rarity: 'raro', weight: 9, sellPrice: 35, xp: 25,
      weightRange: [2.0, 6.0],
      baitId: 'bait_shrimp',
    },
    {
      id: 'kingfish', name: 'Peixe-Rei', color: '#e84393',
      rarity: 'lendario', weight: 1, sellPrice: 120, xp: 80,
      weightRange: [5.0, 15.0],
      baitId: 'bait_royal_lure',
    },
  ],
  // Temas futuros: adicionar 'futuristic' e 'oriental' aqui, mesma estrutura.
};

// Iscas: permanentes, cada uma vinculada a uma espécie específica.
// price = custo único de compra. Uma vez compradas, ficam disponíveis para sempre.
const BAIT_BY_ID = {
  bait_worm:        { id: 'bait_worm',        name: 'Isca de Minhoca', targetFishId: 'trout',    price: 15 },
  bait_grub:        { id: 'bait_grub',        name: 'Isca de Larva',   targetFishId: 'catfish',  price: 30 },
  bait_shrimp:      { id: 'bait_shrimp',      name: 'Isca de Camarão', targetFishId: 'goldcarp', price: 60 },
  bait_royal_lure:  { id: 'bait_royal_lure',  name: 'Isca Real',       targetFishId: 'kingfish', price: 150 },
};

const RARITY_LABELS = {
  comum: 'Comum',
  incomum: 'Incomum',
  raro: 'Raro',
  lendario: 'Lendário',
};

// Chance de um "exemplar excepcional": peso bem acima da faixa normal.
const EXCEPTIONAL_CHANCE = 0.05; // 5%
const EXCEPTIONAL_MULTIPLIER_MIN = 1.2;
const EXCEPTIONAL_MULTIPLIER_MAX = 1.6;

function getFishById(theme, fishId) {
  const list = FISH_BY_THEME[theme] || FISH_BY_THEME.medieval;
  return list.find((f) => f.id === fishId) || null;
}

// Sorteia um peixe da tabela de drop. Se uma isca estiver equipada,
// força fortemente (mas não 100%) a espécie alvo da isca.
function pickFishForTheme(theme, equippedBaitId) {
  const list = FISH_BY_THEME[theme] || FISH_BY_THEME.medieval;

  if (equippedBaitId) {
    const bait = BAIT_BY_ID[equippedBaitId];
    const targetFish = bait && list.find((f) => f.id === bait.targetFishId);
    if (targetFish) {
      // 85% de chance de respeitar a isca, 15% de sortear normalmente
      // (mantém um pouco de variedade mesmo pescando dirigido)
      if (Math.random() < 0.85) return targetFish;
    }
  }

  const totalWeight = list.reduce((sum, f) => sum + f.weight, 0);
  let r = Math.random() * totalWeight;
  for (const fish of list) {
    if (r < fish.weight) return fish;
    r -= fish.weight;
  }
  return list[0];
}

// Gera o peso (kg) de uma captura específica, com chance de exemplar excepcional.
function rollCatchWeight(fish) {
  const [min, max] = fish.weightRange;
  let weight = min + Math.random() * (max - min);

  let exceptional = false;
  if (Math.random() < EXCEPTIONAL_CHANCE) {
    const mult = EXCEPTIONAL_MULTIPLIER_MIN + Math.random() * (EXCEPTIONAL_MULTIPLIER_MAX - EXCEPTIONAL_MULTIPLIER_MIN);
    weight = max * mult;
    exceptional = true;
  }

  return { weight: Math.round(weight * 100) / 100, exceptional };
}

// Exposed globally for other game modules (no module bundler in this phase)
window.FISH_BY_THEME = FISH_BY_THEME;
window.BAIT_BY_ID = BAIT_BY_ID;
window.RARITY_LABELS = RARITY_LABELS;
window.getFishById = getFishById;
window.pickFishForTheme = pickFishForTheme;
window.rollCatchWeight = rollCatchWeight;