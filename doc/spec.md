# Angler-bit — Documento de design e desenvolvimento

## 1. Visão geral

Jogo de pesca em pixel art, em uma janela flutuante desktop (always-on-top), pensada para ficar aberta enquanto você faz outras coisas no computador. O jogador pesca peixes, evolui equipamento (vara, isca), e mantém um inventário/coleção. Visual 8-bit em três temas selecionáveis, todos em modo dark.

**Plataforma:** Electron (desktop, Windows/Mac/Linux)
**Arte:** Pixel art / 8-bit, paleta dark por tema
**Modo de jogo:** Sessão curta e repetível (lançar → esperar → recolher), formato "ocioso/casual" compatível com uso em segundo plano

---

## 2. Temas visuais (3, todos dark)

Cada tema reskina o cenário, paleta de cores e tipos de peixe — a mecânica é a mesma, a ambientação muda.

| Tema | Cenário | Paleta | Identidade |
|---|---|---|---|
| Medieval | Lago perto de castelo, pontes de pedra, fogueiras | Verdes musgo, marrom couro, dourado vela | Peixes "clássicos", tochas, redes velhas |
| Futurista | Doca cyberpunk, tanques de bio-luminescência, neon | Roxo/ciano neon sobre preto | Peixes robóticos/mutantes, hologramas, drones de pesca |
| Oriental | Lago com torii, lanternas, montanhas ao fundo | Vermelho/preto/dourado, com toques de rosa (sakura) | Carpas koi, lendas (dragão-peixe), lanternas flutuantes |

Cada tema pode ter sua própria lista de peixes (mesma estrutura de raridade, nomes/sprites diferentes), e idealmente sua própria trilha/ambiente sonoro simples (pode ficar para fase posterior).

---

## 3. Mecânicas principais

### 3.1 Pesca (core loop)
1. Jogador lança a linha (clique ou tecla)
2. Espera (tempo variável, afetado por upgrades de isca/vara)
3. Indicador visual de mordida (a boia se move)
4. Jogador recolhe a tempo (janela de reação)
5. Resultado: peixe capturado (com raridade) ou escapou

### 3.2 Peixes, raridade e peso (sistema de troféu)
- Tiers: Comum, Incomum, Raro, Lendário (nomes mudam por tema)
- Cada peixe tem: nome, sprite, raridade, faixa de peso (min/max em KG) por espécie, valor de venda, pontos de coleção
- Cada captura gera um peso aleatório dentro da faixa da espécie, com pequena chance de um "exemplar excepcional" acima do máximo normal
- **Recorde pessoal**: o sistema guarda o maior peso já pescado de cada espécie, permanentemente
- **Troféu**: a primeira captura de cada espécie é guardada como troféu (não pode ser vendida); duplicados adicionais da mesma espécie podem ser vendidos livremente
- Tabela de drop ponderada por raridade, mas pode ser direcionada por isca equipada (ver 3.4)

### 3.3 Varas (cosmético)
- Puramente visual — não afeta chance, tempo de espera ou janela de reação
- Serve para personalização/progressão visual (desbloqueada por nível ou compra)
- Pode ter variações por tema (medieval, futurista, oriental)

### 3.4 Iscas (permanentes, específicas por peixe)
- Cada isca é direcionada a uma espécie específica (ex: "Isca de Minhoca" → só atrai Truta)
- Compra única — depois de comprada, fica disponível para equipar a qualquer momento
- Equipar uma isca direciona a próxima pescaria para tentar essa espécie (substitui ou influencia fortemente a tabela de drop padrão)
- Sem isca equipada, a pescaria usa a tabela de drop padrão (ponderada por raridade) do tema atual

### 3.5 Inventário e troféus
- **Troféus**: vitrine com a primeira captura (recorde) de cada espécie já pescada — peso, raridade, data
- **Estoque vendável**: capturas duplicadas (a partir da 2ª de cada espécie) ficam disponíveis para venda manual
- **Venda manual**: o jogador escolhe quando vender; peixes não são convertidos em moeda automaticamente ao capturar
- Moeda usada na loja para comprar iscas e varas

### 3.6 Progressão
- Nível do jogador via XP (XP por captura, mais XP por raridade e por bater recorde pessoal de peso)
- Loja desbloqueando iscas (funcionais) e varas (cosméticas) progressivamente
- Save local em JSON (progresso, inventário, troféus, recordes, configurações, tema escolhido)

---

## 4. Janela flutuante (requisito de UX)

- **Tipo:** widget de tamanho médio (não ícone pequeno, não tela cheia) — pensar em algo como 360×500px como ponto de partida, ajustável
- **Comportamento:** always-on-top, mas sem roubar foco do teclado/mouse de outras janelas quando não está sendo clicado
- **Arrastável:** sim, pelo jogador, para qualquer posição da tela
- **Frameless:** sem barra de título padrão do sistema — UI própria com botão de fechar/minimizar discreto
- **Persistência:** lembrar posição na tela e tema escolhido entre sessões

Tecnicamente, isso é o caso de uso clássico de `BrowserWindow` do Electron com `alwaysOnTop: true`, `frame: false`, e cuidado para não usar `focusable: false` (isso impediria cliques) — o "não roubar foco de outras janelas" é mais sobre não ser uma janela modal/bloqueante do que sobre não poder ser clicada.

---

## 5. Arquitetura técnica

### 5.1 Stack
- **Electron** — shell desktop, janela flutuante, persistência de arquivo local
- **HTML/CSS/JS puro (ou com um framework leve depois)** — lógica de jogo e renderização, igual ao protótipo já feito no chat
- **Canvas 2D** — renderização pixel art (mesma abordagem do protótipo)
- **JSON local** (via `fs` do Node, exposto por `preload.js`) — save de progresso

### 5.2 Estrutura de pastas sugerida

```
pixel-fishing/
├── package.json
├── main.js                 # processo principal do Electron (cria a janela)
├── preload.js              # bridge segura entre o jogo e o sistema de arquivos
├── src/
│   ├── index.html
│   ├── styles/
│   │   ├── base.css
│   │   ├── theme-medieval.css
│   │   ├── theme-futuristic.css
│   │   └── theme-oriental.css
│   ├── game/
│   │   ├── core.js          # loop principal do jogo, estado geral
│   │   ├── fishing.js       # mecânica de lançar/morder/recolher
│   │   ├── fish-data.js     # tabelas de peixes por tema e raridade
│   │   ├── inventory.js     # lógica de inventário e coleção
│   │   ├── shop.js          # loja e upgrades
│   │   ├── progression.js   # XP, níveis, desbloqueios
│   │   └── render.js        # desenho em canvas (sprites, cenário, animações)
│   ├── assets/
│   │   ├── sprites/         # pixel art (peixes, cenário, UI) por tema
│   │   └── sfx/             # sons (fase futura)
│   └── save/
│       └── savegame.json    # gerado em runtime, não versionado
└── docs/
    └── SPEC.md              # este documento
```

### 5.3 Por que essa separação
- `fishing.js`, `inventory.js`, `shop.js`, `progression.js` separados em módulos torna fácil adicionar features sem um arquivo gigante
- `fish-data.js` como tabela de dados pura (sem lógica) facilita adicionar peixes/temas novos sem tocar em código de jogo
- `main.js`/`preload.js` separados do `src/` mantém a fronteira clara entre "Electron/sistema" e "jogo" — importante por segurança (contextIsolation) e organização

---

## 6. Roadmap de desenvolvimento

### Fase 0 — Fundação Electron
- Configurar projeto Electron básico
- Janela flutuante funcionando (always-on-top, frameless, arrastável, tamanho certo)
- Portar o protótipo de pesca (HTML/Canvas já validado no chat) para dentro da janela Electron

### Fase 1 — Loop de jogo completo (1 tema)
- Sistema de peixes com raridade (tabela de dados)
- Inventário básico (coleção de peixes capturados)
- Moeda por venda de peixe
- Save/load em JSON

### Fase 2 — Progressão e loja
- Loja com upgrades de vara e isca
- Sistema de XP e níveis
- Efeito real dos upgrades na mecânica de pesca (tempos, chances, janela de reação)

### Fase 3 — Multi-tema
- Implementar os 3 temas (assets, paleta, tabelas de peixe próprias)
- Seletor de tema na UI
- Persistir tema escolhido no save

### Fase 4 — Polimento
- Animações e efeitos extras (splash, partículas, transições)
- Sons (opcional)
- Empacotamento para distribuição (`electron-builder`) gerando instalável/executável

### Fase 5 — Exploração do "desejo futuro"
Ver seção 7 abaixo — fase de pesquisa, não de implementação imediata.

---

## 7. Desejo futuro: jogo ajudando em tarefas do computador

Você mencionou interesse em que o jogo eventualmente ajude em tarefas do dia a dia, sem ainda saber qual formato. Algumas direções possíveis para explorar mais adiante (nenhuma decidida ainda):

- **Companion de produtividade (estilo "Pomodoro com pesca"):** o jogo só "morde" ou avança progresso quando você está em foco/trabalhando (ex: integrado a um timer), recompensando sessões de trabalho concluídas.
- **Notificações ambientais:** o peixinho na janela reage a eventos do sistema (novo e-mail, lembrete de calendário, build terminou) como um bichinho de estimação que "avisa" algo.
- **Hábito/streak tracker disfarçado de jogo:** cada tarefa do dia marcada como concluída gera uma "pescaria" — gamificação de to-do list.

Essa parte fica para depois que o core do jogo estiver sólido (fim da Fase 2 ou 3), porque definir bem esse gancho exige primeiro saber a fundo o que o jogo já faz.

---

## 8. Decisões já tomadas (para referência rápida)

- Janela: widget médio, always-on-top, permite uso simultâneo de outras janelas
- Robustez: mecânicas mais ricas (loja, upgrades, inventário) **e** código modular/organizado
- Arte: pixel/8-bit, modo dark, 3 temas (medieval, futurista, oriental)
- Colaboração: desenvolvimento conjunto, guiado passo a passo
- Stack: Electron + HTML/CSS/JS + Canvas 2D
- Save: JSON local
- Nome do projeto: **Angler Bit**
- Arte: sprites prontos fornecidos pelo usuário (não geração por IA nem desenho via código); integração planejada para a Fase 4
- Isca: permanente, específica por espécie (compra única, direciona a pescaria à espécie escolhida)
- Vara: puramente cosmética, sem efeito mecânico
- Peso: cada captura tem peso em KG variável por espécie; sistema de recorde pessoal por espécie
- Inventário: venda manual (peixe não vira moeda automaticamente); primeira captura de cada espécie é troféu (não vendível); duplicados vendáveis livremente

## 9. Em aberto (decidir conforme avançamos)

- Tamanho exato da janela (atual: 380×540px, ajustável)
- Se a progressão de XP é compartilhada entre os 3 temas ou independente por tema
- Formato final do "desejo futuro" (Fase 5)
- Como a "vitrine de troféus" será exibida na UI (aba separada? modal? painel lateral?)
- Fórmula exata de chance de "exemplar excepcional" (peso acima da faixa normal)