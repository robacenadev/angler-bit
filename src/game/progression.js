// progression.js
// XP e nível do jogador. Loja/upgrades chegam na Fase 2 e vão consumir isso.

const Progression = (() => {
  let xp = 0;
  let level = 1;

  function xpForNextLevel() {
    return level * 50; // curva simples; pode evoluir depois
  }

  function addXp(amount) {
    xp += amount;
    while (xp >= xpForNextLevel()) {
      xp -= xpForNextLevel();
      level++;
    }
  }

  function getLevel() { return level; }
  function getXp() { return xp; }

  function serialize() {
    return { xp, level };
  }

  function loadFrom(data) {
    if (!data) return;
    xp = data.xp ?? 0;
    level = data.level ?? 1;
  }

  return { addXp, getLevel, getXp, xpForNextLevel, serialize, loadFrom };
})();

window.Progression = Progression;
