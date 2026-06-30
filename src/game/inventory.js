// inventory.js
// Coleção de peixes capturados (troféus + estoque vendável), recordes de peso,
// moedas, e iscas possuídas/equipadas. Venda é manual — nada vira moeda
// automaticamente ao capturar.

const Inventory = (() => {
  let coins = 0;

  // trophies: { fishId: { weight, exceptional, caughtAt } } — primeira captura de cada espécie
  let trophies = {};

  // records: { fishId: maxWeight } — maior peso já pescado daquela espécie
  let records = {};

  // sellableStock: { fishId: quantidade } — capturas duplicadas, prontas pra vender
  let sellableStock = {};

  // ownedBaitIds: array de ids de isca já compradas
  let ownedBaitIds = [];
  let equippedBaitId = null;

  // Registra uma nova captura. Retorna informações úteis pra UI (é troféu novo? bateu recorde?)
  function addCatch(fish, weight, exceptional) {
    const isNewTrophy = !trophies[fish.id];
    const isNewRecord = !records[fish.id] || weight > records[fish.id];

    if (isNewTrophy) {
      trophies[fish.id] = { weight, exceptional, caughtAt: Date.now() };
    } else {
      sellableStock[fish.id] = (sellableStock[fish.id] || 0) + 1;
    }

    if (isNewRecord) {
      records[fish.id] = weight;
    }

    return { isNewTrophy, isNewRecord };
  }

  function getTrophies() { return { ...trophies }; }
  function getRecord(fishId) { return records[fishId] || null; }
  function getSellableCount(fishId) { return sellableStock[fishId] || 0; }
  function getAllSellableStock() { return { ...sellableStock }; }

  // Vende uma unidade do estoque vendável (não afeta o troféu, que é intocável).
  function sellOne(fishId, sellPrice) {
    const count = sellableStock[fishId] || 0;
    if (count <= 0) return false;
    sellableStock[fishId] = count - 1;
    if (sellableStock[fishId] === 0) delete sellableStock[fishId];
    coins += sellPrice;
    return true;
  }

  function sellAll(fishId, sellPrice) {
    const count = sellableStock[fishId] || 0;
    if (count <= 0) return 0;
    delete sellableStock[fishId];
    coins += sellPrice * count;
    return count;
  }

  function getCoins() { return coins; }

  // --- Iscas ---
  function ownsBait(baitId) { return ownedBaitIds.includes(baitId); }

  function buyBait(baitId, price) {
    if (ownsBait(baitId)) return false;
    if (coins < price) return false;
    coins -= price;
    ownedBaitIds.push(baitId);
    return true;
  }

  function equipBait(baitId) {
    if (baitId !== null && !ownsBait(baitId)) return false;
    equippedBaitId = baitId;
    return true;
  }

  function getEquippedBaitId() { return equippedBaitId; }
  function getOwnedBaitIds() { return [...ownedBaitIds]; }

  function serialize() {
    return { coins, trophies, records, sellableStock, ownedBaitIds, equippedBaitId };
  }

  function loadFrom(data) {
    if (!data) return;
    coins = data.coins ?? 0;
    trophies = data.trophies ?? {};
    records = data.records ?? {};
    sellableStock = data.sellableStock ?? {};
    ownedBaitIds = data.ownedBaitIds ?? [];
    equippedBaitId = data.equippedBaitId ?? null;
  }

  return {
    addCatch, getTrophies, getRecord, getSellableCount, getAllSellableStock,
    sellOne, sellAll, getCoins,
    ownsBait, buyBait, equipBait, getEquippedBaitId, getOwnedBaitIds,
    serialize, loadFrom,
  };
})();

window.Inventory = Inventory;