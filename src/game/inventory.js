// inventory.js
// Coleção de peixes capturados + moedas. Fase 1 escopo (loja vem na Fase 2).

const Inventory = (() => {
  let coins = 0;
  let caughtCounts = {}; // { fishId: quantidade }

  function addFish(fish) {
    caughtCounts[fish.id] = (caughtCounts[fish.id] || 0) + 1;
    coins += fish.sellPrice;
  }

  function getCoins() { return coins; }
  function getCaughtCounts() { return { ...caughtCounts }; }
  function hasCaught(fishId) { return !!caughtCounts[fishId]; }

  function serialize() {
    return { coins, caughtCounts };
  }

  function loadFrom(data) {
    if (!data) return;
    coins = data.coins ?? 0;
    caughtCounts = data.caughtCounts ?? {};
  }

  return { addFish, getCoins, getCaughtCounts, hasCaught, serialize, loadFrom };
})();

window.Inventory = Inventory;
