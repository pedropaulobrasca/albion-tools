// Dados de Refino do Albion Online

// Tipos de recursos e seus IDs
export const RESOURCE_TYPES = {
  ore: {
    name: 'Minério',
    nameEn: 'Ore',
    icon: 'T4_ORE',
    raw: {
      T2: 'T2_ORE',
      T3: 'T3_ORE',
      T4: 'T4_ORE',
      T5: 'T5_ORE',
      T6: 'T6_ORE',
      T7: 'T7_ORE',
      T8: 'T8_ORE'
    },
    refined: {
      T2: 'T2_METALBAR',
      T3: 'T3_METALBAR',
      T4: 'T4_METALBAR',
      T5: 'T5_METALBAR',
      T6: 'T6_METALBAR',
      T7: 'T7_METALBAR',
      T8: 'T8_METALBAR'
    },
    refinedName: 'Barra de Metal',
    bonusCity: 'Thetford'
  },
  hide: {
    name: 'Couro',
    nameEn: 'Hide',
    icon: 'T4_HIDE',
    raw: {
      T2: 'T2_HIDE',
      T3: 'T3_HIDE',
      T4: 'T4_HIDE',
      T5: 'T5_HIDE',
      T6: 'T6_HIDE',
      T7: 'T7_HIDE',
      T8: 'T8_HIDE'
    },
    refined: {
      T2: 'T2_LEATHER',
      T3: 'T3_LEATHER',
      T4: 'T4_LEATHER',
      T5: 'T5_LEATHER',
      T6: 'T6_LEATHER',
      T7: 'T7_LEATHER',
      T8: 'T8_LEATHER'
    },
    refinedName: 'Couro Curtido',
    bonusCity: 'Martlock'
  },
  fiber: {
    name: 'Fibra',
    nameEn: 'Fiber',
    icon: 'T4_FIBER',
    raw: {
      T2: 'T2_FIBER',
      T3: 'T3_FIBER',
      T4: 'T4_FIBER',
      T5: 'T5_FIBER',
      T6: 'T6_FIBER',
      T7: 'T7_FIBER',
      T8: 'T8_FIBER'
    },
    refined: {
      T2: 'T2_CLOTH',
      T3: 'T3_CLOTH',
      T4: 'T4_CLOTH',
      T5: 'T5_CLOTH',
      T6: 'T6_CLOTH',
      T7: 'T7_CLOTH',
      T8: 'T8_CLOTH'
    },
    refinedName: 'Tecido',
    bonusCity: 'Lymhurst'
  },
  wood: {
    name: 'Madeira',
    nameEn: 'Wood',
    icon: 'T4_WOOD',
    raw: {
      T2: 'T2_WOOD',
      T3: 'T3_WOOD',
      T4: 'T4_WOOD',
      T5: 'T5_WOOD',
      T6: 'T6_WOOD',
      T7: 'T7_WOOD',
      T8: 'T8_WOOD'
    },
    refined: {
      T2: 'T2_PLANKS',
      T3: 'T3_PLANKS',
      T4: 'T4_PLANKS',
      T5: 'T5_PLANKS',
      T6: 'T6_PLANKS',
      T7: 'T7_PLANKS',
      T8: 'T8_PLANKS'
    },
    refinedName: 'Tábua',
    bonusCity: 'Fort Sterling'
  },
  rock: {
    name: 'Pedra',
    nameEn: 'Rock',
    icon: 'T4_ROCK',
    raw: {
      T2: 'T2_ROCK',
      T3: 'T3_ROCK',
      T4: 'T4_ROCK',
      T5: 'T5_ROCK',
      T6: 'T6_ROCK',
      T7: 'T7_ROCK',
      T8: 'T8_ROCK'
    },
    refined: {
      T2: 'T2_STONEBLOCK',
      T3: 'T3_STONEBLOCK',
      T4: 'T4_STONEBLOCK',
      T5: 'T5_STONEBLOCK',
      T6: 'T6_STONEBLOCK',
      T7: 'T7_STONEBLOCK',
      T8: 'T8_STONEBLOCK'
    },
    refinedName: 'Bloco de Pedra',
    bonusCity: 'Bridgewatch'
  }
};

// Receitas de refino: quantidade de raw e previous tier necessários
export const REFINING_RECIPES = {
  T2: { raw: 1, previousTier: 0 },
  T3: { raw: 2, previousTier: 1 },
  T4: { raw: 2, previousTier: 1 },
  T5: { raw: 3, previousTier: 1 },
  T6: { raw: 4, previousTier: 1 },
  T7: { raw: 5, previousTier: 1 },
  T8: { raw: 5, previousTier: 1 }
};

// Item Values para cálculo de taxa de estação
export const ITEM_VALUES = {
  T2: 2,
  T3: 6,
  T4: 14,
  T5: 30,
  T6: 62,
  T7: 126,
  T8: 254
};

// Base Focus Costs por tier (antes de reduções por mastery)
export const BASE_FOCUS_COSTS = {
  T2: 3,
  T3: 7,
  T4: 14,
  T5: 30,
  T6: 62,
  T7: 126,
  T8: 254
};

// Bônus de produção
export const PRODUCTION_BONUSES = {
  base: 18,           // Base em qualquer cidade
  cityBonus: 40,      // Bônus adicional na cidade especializada
  focus: 59,          // Bônus ao usar focus
  dailyLow: 10,       // Bônus diário baixo
  dailyHigh: 20       // Bônus diário alto
};

// Cidades e seus bônus de refino
export const REFINING_CITIES = {
  'Thetford': { bonus: 'ore', color: '#8B4513' },
  'Martlock': { bonus: 'hide', color: '#4169E1' },
  'Lymhurst': { bonus: 'fiber', color: '#228B22' },
  'Fort Sterling': { bonus: 'wood', color: '#A9A9A9' },
  'Bridgewatch': { bonus: 'rock', color: '#FFD700' },
  'Caerleon': { bonus: null, color: '#DC143C' },
  'Brecilien': { bonus: null, color: '#9932CC' }
};

// Calcula o Resource Return Rate a partir do Production Bonus
export function calculateRRR(productionBonus) {
  return productionBonus / (100 + productionBonus);
}

// Calcula o Production Bonus total
export function getProductionBonus(city, resourceType, useFocus = false, dailyBonus = 0) {
  let bonus = PRODUCTION_BONUSES.base;

  // Adiciona bônus da cidade se for a especializada
  const cityData = REFINING_CITIES[city];
  if (cityData && cityData.bonus === resourceType) {
    bonus += PRODUCTION_BONUSES.cityBonus;
  }

  // Adiciona bônus de focus
  if (useFocus) {
    bonus += PRODUCTION_BONUSES.focus;
  }

  // Adiciona bônus diário
  bonus += dailyBonus;

  return bonus;
}

// Calcula a taxa da estação
// stationFee = silver por 100 nutrição (ex: 930)
// itemValue = nutrição consumida pelo item
// Taxa = itemValue × (stationFee / 100)
export function calculateStationFee(tier, stationFee) {
  const itemValue = ITEM_VALUES[tier];
  return Math.round(itemValue * (stationFee / 100));
}

// Calcula o custo de focus com base nas masteries
export function calculateFocusCost(tier, masteryLevels = {}) {
  const baseCost = BASE_FOCUS_COSTS[tier];

  // Calcula Focus Cost Efficiency
  // Cada tier mastery contribui com 0.3 para todos + 2.5 para o tier específico
  let fce = 0;

  const tiers = ['T4', 'T5', 'T6', 'T7', 'T8'];
  tiers.forEach(t => {
    const level = masteryLevels[t] || 0;
    fce += level * 0.3; // Contribuição para todos
    if (t === tier) {
      fce += level * 2.5; // Contribuição específica do tier
    }
  });

  // Custo = baseCost × (fce/10000)^0.5
  // Mas se fce < 100, usamos fórmula simplificada
  if (fce <= 0) return baseCost;

  // Cada 100 FCE = custo reduzido pela metade (0.5^(fce/100))
  const reduction = Math.pow(0.5, fce / 100);
  return Math.round(baseCost * reduction);
}

// Calcula lucro de refino para um tier específico
export function calculateRefiningProfit({
  tier,
  rawPrice,
  previousTierPrice,
  refinedPrice,
  productionBonus,
  stationTax = 0,
  marketTax = 0.065, // 6.5% padrão (2.5% setup + 4% venda com premium)
  useFocus = false,
  masteryLevels = {}
}) {
  const recipe = REFINING_RECIPES[tier];
  const rrr = calculateRRR(productionBonus);

  // Custo dos materiais
  const rawCost = rawPrice * recipe.raw;
  const previousCost = previousTierPrice * recipe.previousTier;
  const totalMaterialCost = rawCost + previousCost;

  // Custo efetivo considerando retorno
  const effectiveCost = totalMaterialCost * (1 - rrr);

  // Taxa da estação
  const stationFee = calculateStationFee(tier, stationTax);

  // Receita da venda (já descontando taxa do mercado)
  const grossRevenue = refinedPrice;
  const marketFee = Math.round(grossRevenue * marketTax);
  const netRevenue = grossRevenue - marketFee;

  // Lucro
  const profit = netRevenue - effectiveCost - stationFee;

  // Custo de focus (se usar)
  const focusCost = useFocus ? calculateFocusCost(tier, masteryLevels) : 0;

  // Lucro por focus (eficiência)
  const profitPerFocus = focusCost > 0 ? profit / focusCost : 0;

  return {
    tier,
    rawCost,
    previousCost,
    totalMaterialCost,
    effectiveCost: Math.round(effectiveCost),
    stationFee,
    grossRevenue,
    marketFee,
    netRevenue,
    profit: Math.round(profit),
    rrr: (rrr * 100).toFixed(1),
    productionBonus,
    focusCost,
    profitPerFocus: Math.round(profitPerFocus),
    isProfitable: profit > 0
  };
}

// Tiers disponíveis para refino
export const REFINING_TIERS = ['T3', 'T4', 'T5', 'T6', 'T7', 'T8'];

// Níveis de encantamento disponíveis
export const ENCHANTMENT_LEVELS = [0, 1, 2, 3, 4];

// Tiers que suportam encantamento (T4+)
export const ENCHANTABLE_TIERS = ['T4', 'T5', 'T6', 'T7', 'T8'];

// Gera o ID de um item com encantamento
// Ex: T6_HIDE com enchant 2 -> T6_HIDE_LEVEL2@2
export function getEnchantedItemId(baseId, enchantLevel) {
  if (!enchantLevel || enchantLevel === 0) return baseId;
  return `${baseId}_LEVEL${enchantLevel}@${enchantLevel}`;
}

// Verifica se um tier suporta encantamento
export function tierSupportsEnchantment(tier) {
  return ENCHANTABLE_TIERS.includes(tier);
}

// Retorna o nome do encantamento para exibição
export function getEnchantmentLabel(level) {
  if (level === 0) return 'Normal';
  return `.${level}`;
}
