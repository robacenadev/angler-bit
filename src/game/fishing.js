// fishing.js
// Máquina de estados do "lançar -> esperar -> mordida -> recolher".
// Não sabe nada de inventário, loja ou XP — só emite eventos (onCatch, onMiss).
// A vara não afeta nada aqui (é puramente cosmética, tratada na UI/render).

const Fishing = (() => {
  let state = 'idle'; // idle | casting | waiting | catch
  let theme = 'medieval';
  let fishBite = false;
  let biteTimer = 0;
  let waitTimer = 0;
  let currentFish = null;
  let callbacks = {};

  // Tempos fixos por fase — não mais afetados por equipamento (vara é cosmética).
  // Iscas afetam apenas QUAL peixe aparece, não o tempo de espera/janela de reação.
  const TIMING = {
    waitTimeMin: 80,
    waitTimeMax: 200,
    biteWindowMin: 50,
    biteWindowMax: 130,
  };

  function setTheme(t) { theme = t; }

  function on(eventName, fn) { callbacks[eventName] = fn; }
  function emit(eventName, payload) { if (callbacks[eventName]) callbacks[eventName](payload); }

  function cast() {
    if (state !== 'idle') return;
    state = 'casting';
    emit('cast');
  }

  function onCastAnimationDone() {
    state = 'waiting';
    fishBite = false;
    waitTimer = TIMING.waitTimeMin + Math.random() * (TIMING.waitTimeMax - TIMING.waitTimeMin);
    emit('waitingStart');
  }

  function reel() {
    if (state !== 'waiting') return;
    if (fishBite) {
      state = 'catch';
      const { weight, exceptional } = window.rollCatchWeight(currentFish);
      emit('catchSuccess', { fish: currentFish, weight, exceptional });
    } else {
      state = 'idle';
      emit('catchMiss');
    }
  }

  function finishCatchDisplay() {
    state = 'idle';
    currentFish = null;
  }

  function tick() {
    if (state === 'waiting') {
      if (!fishBite) {
        waitTimer--;
        if (waitTimer <= 0) {
          fishBite = true;
          biteTimer = TIMING.biteWindowMin + Math.random() * (TIMING.biteWindowMax - TIMING.biteWindowMin);
          const equippedBaitId = window.Inventory ? window.Inventory.getEquippedBaitId() : null;
          currentFish = window.pickFishForTheme(theme, equippedBaitId);
          emit('biteStart');
        }
      } else {
        biteTimer--;
        if (biteTimer <= 0) {
          fishBite = false;
          state = 'idle';
          emit('biteExpired');
        }
      }
    }
  }

  function getState() { return state; }
  function isBiting() { return fishBite; }

  return {
    setTheme, on,
    cast, onCastAnimationDone, reel, finishCatchDisplay, tick,
    getState, isBiting,
  };
})();

window.Fishing = Fishing;