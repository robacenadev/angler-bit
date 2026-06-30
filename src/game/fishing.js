// fishing.js
// Máquina de estados do "lançar -> esperar -> mordida -> recolher".
// Não sabe nada de inventário, loja ou XP — só emite eventos (onCatch, onMiss).

const Fishing = (() => {
  let state = 'idle'; // idle | casting | waiting | catch
  let theme = 'medieval';
  let fishBite = false;
  let biteTimer = 0;
  let waitTimer = 0;
  let currentFish = null;
  let callbacks = {};

  // Equipamento afeta estes valores (Fase 2 vai ligar isso na loja real)
  let gear = {
    waitTimeMin: 80,
    waitTimeMax: 200,
    biteWindowMin: 50,
    biteWindowMax: 130,
  };

  function setTheme(t) { theme = t; }
  function setGear(newGear) { gear = { ...gear, ...newGear }; }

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
    waitTimer = gear.waitTimeMin + Math.random() * (gear.waitTimeMax - gear.waitTimeMin);
    emit('waitingStart');
  }

  function reel() {
    if (state !== 'waiting') return;
    if (fishBite) {
      state = 'catch';
      emit('catchSuccess', currentFish);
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
          biteTimer = gear.biteWindowMin + Math.random() * (gear.biteWindowMax - gear.biteWindowMin);
          currentFish = window.pickFishForTheme(theme);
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
    setTheme, setGear, on,
    cast, onCastAnimationDone, reel, finishCatchDisplay, tick,
    getState, isBiting,
  };
})();

window.Fishing = Fishing;
