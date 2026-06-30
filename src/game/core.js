// core.js
// Conecta os módulos, roda o loop de animação, liga os botões da UI e
// cuida de salvar/carregar o progresso via window.gameAPI (exposto pelo preload).

(function () {
  const canvas = document.getElementById('game-canvas');
  const btnAction = document.getElementById('btn-action');
  const hudScore = document.getElementById('hud-score');
  const hudCoins = document.getElementById('hud-coins');
  const hudMessage = document.getElementById('hud-message');
  const btnMinimize = document.getElementById('btn-minimize');
  const btnClose = document.getElementById('btn-close');

  const CURRENT_THEME = 'medieval'; // Fase 3 vai tornar isso escolhível

  const THEME_PALETTE = {
    medieval: {
      skyTop: '#3a4a32',
      waterTop: '#274a5e',
      waterBottom: '#0d1f2a',
      bankLine: '#1f2e1a',
    },
  };

  let bobX = 0, bobY = 0, animT = 0;
  let fishList = [];
  let totalCaught = 0;

  let renderInitialized = false;

  function setCanvasSize() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    if (!renderInitialized) {
      Render.init(canvas);
      renderInitialized = true;
    } else {
      Render.resize(canvas);
    }
  }

  function spawnSwimmingFish() {
    fishList = [];
    for (let i = 0; i < 5; i++) {
      fishList.push({
        x: Math.random() * canvas.width,
        y: Render.waterY() + 20 + Math.random() * (canvas.height - Render.waterY() - 30),
        dir: Math.random() > 0.5 ? 1 : -1,
        spd: 0.3 + Math.random() * 0.5,
        color: ['#c0772a', '#6b4c8a', '#f5c518'][Math.floor(Math.random() * 3)],
      });
    }
  }

  function showMessage(text, ms) {
    hudMessage.textContent = text;
    if (ms) {
      clearTimeout(showMessage._t);
      showMessage._t = setTimeout(() => { hudMessage.textContent = ''; }, ms);
    }
  }

  function updateHud() {
    hudScore.textContent = `🐟 Pescados: ${totalCaught}`;
    hudCoins.textContent = `💰 ${Inventory.getCoins()}`;
  }

  // --- Wire fishing events to inventory/progression/UI ---
  Fishing.on('cast', () => {
    bobX = canvas.width * 0.55 + Math.random() * canvas.width * 0.2;
    bobY = Render.waterY() - 10;
    btnAction.textContent = '...';
    btnAction.disabled = true;
    let t = 0;
    const castInterval = setInterval(() => {
      bobY = Render.waterY() - 10 + t * 3;
      t++;
      if (bobY >= Render.waterY() + 6) {
        bobY = Render.waterY() + 6;
        clearInterval(castInterval);
        btnAction.disabled = false;
        btnAction.textContent = '🎣 RECOLHER';
        Fishing.onCastAnimationDone();
      }
    }, 16);
  });

  Fishing.on('waitingStart', () => showMessage('Aguardando mordida...'));
  Fishing.on('biteStart', () => showMessage('⚡ Morde! Clique em RECOLHER!'));
  Fishing.on('biteExpired', () => {
    showMessage('O peixe escapou...', 1800);
    btnAction.textContent = '🎣 LANÇAR';
  });

  Fishing.on('catchSuccess', (fish) => {
    Inventory.addFish(fish);
    Progression.addXp(fish.xp);
    totalCaught++;
    updateHud();
    showMessage(`${fish.name} capturado! +${fish.sellPrice} moedas`, 2200);
    btnAction.textContent = '🎣 LANÇAR';
    saveGame();
    setTimeout(() => Fishing.finishCatchDisplay(), 1200);
  });

  Fishing.on('catchMiss', () => {
    showMessage('Sem sorte, tente de novo!', 1800);
    btnAction.textContent = '🎣 LANÇAR';
  });

  btnAction.addEventListener('click', () => {
    const state = Fishing.getState();
    if (state === 'idle') Fishing.cast();
    else if (state === 'waiting') Fishing.reel();
  });

  btnMinimize.addEventListener('click', () => window.gameAPI?.minimizeWindow());
  btnClose.addEventListener('click', () => window.gameAPI?.closeWindow());

  // --- Save / load ---
  async function saveGame() {
    if (!window.gameAPI) return;
    await window.gameAPI.saveGame({
      theme: CURRENT_THEME,
      totalCaught,
      inventory: Inventory.serialize(),
      progression: Progression.serialize(),
    });
  }

  async function loadGame() {
    if (!window.gameAPI) return;
    const result = await window.gameAPI.loadGame();
    if (result.ok && result.data) {
      totalCaught = result.data.totalCaught ?? 0;
      Inventory.loadFrom(result.data.inventory);
      Progression.loadFrom(result.data.progression);
    }
    updateHud();
  }

  // --- Main loop ---
  function update() {
    animT++;
    Fishing.tick();
    for (const f of fishList) {
      f.x += f.dir * f.spd;
      if (f.x > canvas.width + 20) f.x = -20;
      if (f.x < -20) f.x = canvas.width + 20;
    }
  }

  function draw() {
    Render.clear();
    Render.drawScene(THEME_PALETTE[CURRENT_THEME]);
    for (const f of fishList) Render.drawFish(f.x, f.y, f.dir, f.color);
    const state = Fishing.getState();
    if (state !== 'idle') {
      Render.drawLine(canvas.width * 0.5, Render.waterY() - 30, bobX, bobY);
      Render.drawBobber(bobX, bobY, Fishing.isBiting());
    }
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  // --- Init ---
  window.addEventListener('resize', () => { setCanvasSize(); spawnSwimmingFish(); });

  function initGame() {
    setCanvasSize();
    if (canvas.height === 0) {
      // Layout ainda não assentou (frame zero) — tenta de novo no próximo frame.
      requestAnimationFrame(initGame);
      return;
    }
    spawnSwimmingFish();
    Fishing.setTheme(CURRENT_THEME);
    loadGame().then(() => loop());
  }

  initGame();
})();
