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
  'Caerleon': 'Caerleon'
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

export { CITIES, CITY_BONUSES };
