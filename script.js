
//STATS
const state = {
  score: 0,
  coins: 0,
  clickPower: 1,
  multiplier: 1,
  autoIncome: 0,
  level: 1,
  xp: 0,
  log: []
};


function formatNumber(n) {
  return Math.floor(n).toLocaleString("fr-FR");
}

function addLog(message) {
  const time = new Date().toLocaleTimeString("fr-FR");
  state.log.unshift(`[${time}] ${message}`);
  state.log = state.log.slice(0, 20);
}

function xpToNext(level) {
  return 100 * level;
}

function render(state) {

  document.getElementById("score").textContent = formatNumber(state.score);
  document.getElementById("coins").textContent = formatNumber(state.coins);
  document.getElementById("clickPower").textContent = formatNumber(state.clickPower);
  document.getElementById("multiplier").textContent = state.multiplier.toFixed(2);
  document.getElementById("autoIncome").textContent = formatNumber(state.autoIncome);

  document.getElementById("level").textContent = formatNumber(state.level);
  document.getElementById("xp").textContent = formatNumber(state.xp);
  document.getElementById("xpNext").textContent = formatNumber(xpToNext(state.level));


  renderShop(state);
  document.getElementById("log").textContent = state.log.join("\n");
}


// Chaque clic
function computeClickGain(state) {
  return state.clickPower * state.multiplier;
}

// bonus click
function applyGain(state, amount) {
  state.score += amount;
  state.coins += amount;
}


function addXp(state, amount) {
  state.xp += amount;
}

function tryLevelUp(state) {
  while (state.xp >= xpToNext(state.level)) {
    state.xp -= xpToNext(state.level);
    state.level += 1;

    // Bonus simple
    state.multiplier += 0.05;

    addLog(`🎉 Niveau up ! Niveau ${state.level} (bonus : multiplier +0.05)`);
  }
}

function handleClick() {
  const gain = computeClickGain(state);
  applyGain(state, gain);

  // XP +1 par clic
  addXp(state, 1);
  tryLevelUp(state);

  render(state);
}

//SHOP

const SHOP_ITEMS = [
  {
    id: "clickPowerPlus",
    name: "+1 ClickPower",
    baseCost: 10,
    costGrowth: 1.15,
    owned: 0,
    description: "Augmente clickPower de +1",
    effect: function (state) {
      state.clickPower += 1;
    }
  },
  {
    id: "multiplierPlus",
    name: "+0.10 Multiplier",
    baseCost: 50,
    costGrowth: 1.20,
    owned: 0,
    description: "Augmente multiplier de +0.10",
    effect: function (state) {
      state.multiplier += 0.10;
    }
  },
  {
    id: "autoIncomePlus",
    name: "+1 AutoIncome",
    baseCost: 30,
    costGrowth: 1.18,
    owned: 0,
    description: "Gagne +1 coin par seconde",
    effect: function (state) {
      state.autoIncome += 1;
    }
  }
];

function getItemById(id) {
  return SHOP_ITEMS.find(item => item.id === id);
}

function getItemCost(item) {
  return item.baseCost * Math.pow(item.costGrowth, item.owned);
}

function canBuy(state, item) {
  return state.coins >= getItemCost(item);
}

function buyItem(state, itemId) {
  const item = getItemById(itemId);
  if (!item) return;

  if (!canBuy(state, item)) {
    addLog(`❌ Pas assez de coins pour "${item.name}"`);
    return;
  }

  const cost = getItemCost(item);
  state.coins -= cost;
  item.owned += 1;
  item.effect(state);

  addLog(`✅ Achat: ${item.name} (coût: ${formatNumber(cost)}) — possédé: ${item.owned}`);
  render(state);
}

function renderShop(state) {
  const shopEl = document.getElementById("shop");
  shopEl.innerHTML = "";

  for (const item of SHOP_ITEMS) {
    const cost = getItemCost(item);
    const disabled = !canBuy(state, item);

    const div = document.createElement("div");
    div.className = "shop-item";

    div.innerHTML = `
      <h4>${item.name} <small>(possédé: ${item.owned})</small></h4>
      <small>${item.description}</small>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
        <div><b>Coût :</b> ${formatNumber(cost)} coins</div>
        <button data-buy="${item.id}" ${disabled ? "disabled" : ""}>Buy</button>
      </div>
    `;

    shopEl.appendChild(div);
  }
}

// Event shop
document.getElementById("shop").addEventListener("click", function (e) {
  const btn = e.target.closest("button[data-buy]");
  if (!btn) return;
  buyItem(state, btn.dataset.buy);
});



function updateEffects(state) {

}

function tick(state) {
  applyGain(state, state.autoIncome);
  updateEffects(state);
  render(state);
}

let loopId = null;


function startGameLoop() {
  if (loopId !== null) return;
  addLog("▶️ Game loop démarrée (tick toutes les 1s)");
  loopId = setInterval(() => tick(state), 1000);
  render(state);
}

function resetGame() {
  // Stop loop if running
  if (loopId !== null) {
    clearInterval(loopId);
    loopId = null;
  }

  // Reset 
  state.score = 0;
  state.coins = 0;
  state.clickPower = 1;
  state.multiplier = 1;
  state.autoIncome = 0;
  state.level = 1;
  state.xp = 0;
  state.log = [];

  // Reset shop 
  SHOP_ITEMS.forEach(item => {
    item.owned = 0;
  });

  addLog("🔄 Jeu réinitialisé à zéro !");
  render(state);
}

document.getElementById("btnStart").addEventListener("click", startGameLoop);
document.getElementById("btnReset").addEventListener("click", resetGame);




const ball = document.getElementById("ball");

ball.addEventListener("click", function () {

  handleClick();
});


addLog("✅ Jeu prêt. Clique sur Sonic !");
render(state);
