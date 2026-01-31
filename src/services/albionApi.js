import { RESOURCE_TYPES, REFINING_TIERS, getEnchantedItemId, tierSupportsEnchantment } from '../data/refining';

const API_BASE = 'https://west.albion-online-data.com/api/v2';

// Formata tempo relativo (ex: "há 2 horas")
export function formatTimeAgo(dateString) {
  if (!dateString) return 'N/A';

  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return 'agora';
  if (diffMinutes < 60) return `${diffMinutes}min`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return `${Math.floor(diffDays / 7)}sem`;
}

const CITIES = {
  'Martlock': 'Martlock',
  'Bridgewatch': 'Bridgewatch',
  'Fort Sterling': 'Fort Sterling',
  'Lymhurst': 'Lymhurst',
  'Thetford': 'Thetford',
  'Caerleon': 'Caerleon',
  'Brecilien': 'Brecilien'
};

const CITY_BONUSES = {
  'Thetford': 'ore', // Metal bars
  'Martlock': 'hide', // Leather
  'Lymhurst': 'fiber', // Cloth
  'Fort Sterling': 'wood', // Planks
  'Bridgewatch': 'rock', // Stone blocks
  'Caerleon': null // No bonus
};

// Busca preços de múltiplos itens
export async function getPrices(itemIds, cities = ['Martlock'], quality = 1) {
  try {
    const itemList = Array.isArray(itemIds) ? itemIds.join(',') : itemIds;
    const locationList = Array.isArray(cities) ? cities.join(',') : cities;
    
    const url = `${API_BASE}/stats/prices/${itemList}.json?locations=${locationList}&qualities=${quality}`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error('Falha ao buscar preços');
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erro ao buscar preços:', error);
    throw error;
  }
}

// Calcula taxas de mercado
export function calculateMarketTaxes(price, isPremium = true) {
  const setupFee = price * 0.025; // 2.5% fixo
  const salesTax = price * (isPremium ? 0.04 : 0.08); // 4% premium, 8% normal
  
  return {
    setupFee: Math.round(setupFee),
    salesTax: Math.round(salesTax),
    totalTax: Math.round(setupFee + salesTax)
  };
}

// Calcula se vale vender direto ou por pedido
export function calculateBestSellStrategy(sellPrice, buyPrice, quantity, isPremium = true) {
  // Venda rápida (aceitar melhor ordem de compra)
  const quickTaxes = calculateMarketTaxes(buyPrice, isPremium);
  const quickNetPerUnit = buyPrice - quickTaxes.totalTax;
  const quickTotal = quickNetPerUnit * quantity;
  
  // Pedido de venda
  const orderTaxes = calculateMarketTaxes(sellPrice, isPremium);
  const orderNetPerUnit = sellPrice - orderTaxes.totalTax;
  const orderTotal = orderNetPerUnit * quantity;
  
  const difference = orderTotal - quickTotal;
  const differencePerUnit = orderNetPerUnit - quickNetPerUnit;
  
  // Se a diferença for menor que 2 ajustes de taxa, não vale
  const adjustCost = orderTaxes.setupFee * 2;
  const worthIt = difference > adjustCost;
  
  return {
    quickSale: {
      price: buyPrice,
      netPerUnit: quickNetPerUnit,
      total: quickTotal,
      taxes: quickTaxes
    },
    sellOrder: {
      price: sellPrice,
      netPerUnit: orderNetPerUnit,
      total: orderTotal,
      taxes: orderTaxes
    },
    difference,
    differencePerUnit,
    adjustCost,
    worthIt,
    recommendation: worthIt 
      ? `Vale criar pedido de venda! Você ganha ${difference.toLocaleString()} silver a mais.`
      : `Vende direto! A diferença de ${difference.toLocaleString()} não compensa o risco de ajustes.`
  };
}

// Calcula Resource Return Rate
export function calculateRRR(productionBonus) {
  return productionBonus / (100 + productionBonus);
}

// Calcula lucro de refino
export function calculateRefiningProfit(params) {
  const {
    rawPrice,
    previousTierPrice,
    refinedPrice,
    rawQuantity,
    hasBonus,
    useFocus,
    isPremium = true
  } = params;
  
  // Production bonus
  let productionBonus = 18; // Base
  if (hasBonus) productionBonus += 40; // City bonus
  if (useFocus) productionBonus += 59; // Focus bonus
  
  const rrr = calculateRRR(productionBonus);
  
  // Custo dos materiais
  const rawCost = rawPrice * rawQuantity;
  const totalCost = rawCost + previousTierPrice;
  
  // Retorno de materiais
  const returnValue = totalCost * rrr;
  
  // Custo efetivo
  const effectiveCost = totalCost - returnValue;
  
  // Receita da venda
  const taxes = calculateMarketTaxes(refinedPrice, isPremium);
  const netRevenue = refinedPrice - taxes.totalTax;
  
  // Lucro
  const profit = netRevenue - effectiveCost;
  const profitMargin = (profit / effectiveCost) * 100;
  
  return {
    effectiveCost: Math.round(effectiveCost),
    netRevenue: Math.round(netRevenue),
    profit: Math.round(profit),
    profitMargin: profitMargin.toFixed(2),
    rrr: (rrr * 100).toFixed(1),
    returnValue: Math.round(returnValue),
    taxes
  };
}

// Materiais necessários por tier
export const REFINING_RECIPES = {
  2: { raw: 1, previous: 0 },
  3: { raw: 2, previous: 1 },
  4: { raw: 2, previous: 1 },
  5: { raw: 3, previous: 1 },
  6: { raw: 4, previous: 1 },
  7: { raw: 5, previous: 1 },
  8: { raw: 5, previous: 1 }
};

// Busca todos os preços necessários para cálculo de refino
// enchantLevel: 0 = normal, 1-4 = encantamento
export async function getRefiningPrices(resourceType, city, enchantLevel = 0) {
  try {
    const resource = RESOURCE_TYPES[resourceType];
    if (!resource) throw new Error('Tipo de recurso inválido');

    // Monta lista de IDs para buscar
    // Raw: T3-T8, Refined: T2-T8
    const itemIds = [];
    const itemIdMap = { raw: {}, refined: {} };

    // Raw resources (T3-T8 para refinar T3-T8)
    REFINING_TIERS.forEach(tier => {
      const baseId = resource.raw[tier];
      // Só aplica encantamento em T4+
      const enchant = tierSupportsEnchantment(tier) ? enchantLevel : 0;
      const itemId = getEnchantedItemId(baseId, enchant);
      itemIds.push(itemId);
      itemIdMap.raw[tier] = itemId;
    });

    // Refined resources (T2-T8 - T2 é necessário para refinar T3)
    ['T2', ...REFINING_TIERS].forEach(tier => {
      const baseId = resource.refined[tier];
      // Só aplica encantamento em T4+
      const enchant = tierSupportsEnchantment(tier) ? enchantLevel : 0;
      const itemId = getEnchantedItemId(baseId, enchant);
      itemIds.push(itemId);
      itemIdMap.refined[tier] = itemId;
    });

    // Busca preços de todas as cidades principais
    const cities = Object.keys(CITIES);
    const url = `${API_BASE}/stats/prices/${itemIds.join(',')}.json?locations=${cities.join(',')}`;

    const response = await fetch(url);
    if (!response.ok) throw new Error('Falha ao buscar preços de refino');

    const data = await response.json();

    // Organiza os preços por tipo e tier
    const prices = {
      raw: {},    // Preços de matéria prima
      refined: {} // Preços de material refinado
    };

    // Inicializa estrutura por tier
    REFINING_TIERS.forEach(tier => {
      prices.raw[tier] = {};
      prices.refined[tier] = {};
    });
    prices.refined['T2'] = {}; // T2 refined também é necessário

    // Processa os dados retornados (filtra apenas quality=1)
    data.forEach(item => {
      // Ignora qualidades diferentes de 1 (Normal)
      if (item.quality !== 1) return;

      const itemId = item.item_id;
      const itemCity = item.city;

      // Identifica se é raw ou refined e qual tier usando o mapa
      Object.entries(itemIdMap.raw).forEach(([tier, id]) => {
        if (itemId === id && prices.raw[tier]) {
          prices.raw[tier][itemCity] = {
            sellPrice: item.sell_price_min || 0,
            buyPrice: item.buy_price_max || 0,
            sellDate: item.sell_price_min_date,
            buyDate: item.buy_price_max_date
          };
        }
      });

      Object.entries(itemIdMap.refined).forEach(([tier, id]) => {
        if (itemId === id && prices.refined[tier]) {
          prices.refined[tier][itemCity] = {
            sellPrice: item.sell_price_min || 0,
            buyPrice: item.buy_price_max || 0,
            sellDate: item.sell_price_min_date,
            buyDate: item.buy_price_max_date
          };
        }
      });
    });

    return {
      resourceType,
      resourceName: resource.name,
      bonusCity: resource.bonusCity,
      enchantLevel,
      prices,
      itemIdMap
    };
  } catch (error) {
    console.error('Erro ao buscar preços de refino:', error);
    throw error;
  }
}

// Encontra o melhor preço de compra para um item em todas as cidades
export function findBestBuyPrice(tierPrices) {
  let best = { city: null, price: Infinity };

  Object.entries(tierPrices).forEach(([city, data]) => {
    if (data.sellPrice > 0 && data.sellPrice < best.price) {
      best = { city, price: data.sellPrice, date: data.sellDate };
    }
  });

  return best.city ? best : null;
}

// Encontra o melhor preço de venda para um item em todas as cidades
export function findBestSellPrice(tierPrices) {
  let best = { city: null, price: 0 };

  Object.entries(tierPrices).forEach(([city, data]) => {
    if (data.sellPrice > best.price) {
      best = { city, price: data.sellPrice, date: data.sellDate };
    }
  });

  return best.city ? best : null;
}

export { CITIES, CITY_BONUSES };
