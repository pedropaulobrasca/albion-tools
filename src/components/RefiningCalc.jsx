import { useState, useEffect } from 'react';
import { RefreshCw, Zap, ZapOff, TrendingUp, TrendingDown, AlertCircle, MapPin, ShoppingCart } from 'lucide-react';
import {
  RESOURCE_TYPES,
  REFINING_RECIPES,
  REFINING_CITIES,
  REFINING_TIERS,
  ENCHANTMENT_LEVELS,
  getProductionBonus,
  calculateRRR,
  calculateRefiningProfit,
  getEnchantedItemId,
  tierSupportsEnchantment,
  getEnchantmentLabel
} from '../data/refining';
import { getRefiningPrices, findBestBuyPrice } from '../services/albionApi';
import { getItemIconUrl } from '../data/items';

export default function RefiningCalc() {
  const [resourceType, setResourceType] = useState('ore');
  const [city, setCity] = useState('Thetford');
  const [useFocus, setUseFocus] = useState(true);
  const [stationFee, setStationFee] = useState(800);
  const [prices, setPrices] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState([]);
  const [enchantLevel, setEnchantLevel] = useState(0);
  const [buyCity, setBuyCity] = useState('auto'); // 'auto' = melhor preço
  const [sellCity, setSellCity] = useState('auto'); // 'auto' = melhor preço
  const [quantity, setQuantity] = useState(1);
  const [itemIdMap, setItemIdMap] = useState(null);

  useEffect(() => {
    fetchPrices();
  }, [resourceType, enchantLevel]);

  useEffect(() => {
    if (prices) {
      calculateAll();
    }
  }, [prices, city, useFocus, stationFee, buyCity, sellCity, quantity]);

  const fetchPrices = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getRefiningPrices(resourceType, city, enchantLevel);
      setPrices(data.prices);
      setItemIdMap(data.itemIdMap);
    } catch (err) {
      setError('Erro ao buscar preços. Tente novamente.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Encontra o melhor preço de compra em todas as cidades
  const findBestPrice = (tierPrices) => {
    if (!tierPrices) return null;
    let best = { city: null, price: Infinity };

    Object.entries(tierPrices).forEach(([cityName, data]) => {
      if (data.sellPrice > 0 && data.sellPrice < best.price) {
        best = { city: cityName, price: data.sellPrice };
      }
    });

    return best.city ? best : null;
  };

  // Encontra o melhor preço de venda em todas as cidades
  const findBestSellPrice = (tierPrices) => {
    if (!tierPrices) return null;
    let best = { city: null, price: 0 };

    Object.entries(tierPrices).forEach(([cityName, data]) => {
      if (data.sellPrice > best.price) {
        best = { city: cityName, price: data.sellPrice };
      }
    });

    return best.city ? best : null;
  };

  const calculateAll = () => {
    if (!prices) return;

    const resource = RESOURCE_TYPES[resourceType];
    const productionBonus = getProductionBonus(city, resourceType, useFocus);

    const calculatedResults = REFINING_TIERS.map(tier => {
      const recipe = REFINING_RECIPES[tier];
      const prevTier = `T${parseInt(tier.slice(1)) - 1}`;

      // Encontra melhores preços em todas as cidades (para referência)
      const bestRawPrice = findBestPrice(prices.raw[tier]);
      const bestPrevPrice = findBestPrice(prices.refined[prevTier]);
      const bestSellPriceData = findBestSellPrice(prices.refined[tier]);

      // Determina cidade de compra (auto = melhor preço, ou cidade específica)
      const effectiveBuyCity = buyCity === 'auto' ? bestRawPrice?.city : buyCity;
      const effectivePrevBuyCity = buyCity === 'auto' ? bestPrevPrice?.city : buyCity;

      // Determina cidade de venda (auto = melhor preço, ou cidade específica)
      const effectiveSellCity = sellCity === 'auto' ? bestSellPriceData?.city : sellCity;

      // Preços baseados nas cidades selecionadas
      const rawPriceData = prices.raw[tier]?.[effectiveBuyCity];
      const prevRefinedPriceData = prices.refined[prevTier]?.[effectivePrevBuyCity];
      const refinedPriceData = prices.refined[tier]?.[effectiveSellCity];

      const rawPrice = rawPriceData?.sellPrice || 0;
      const refinedPrice = refinedPriceData?.sellPrice || 0;
      const previousTierPrice = prevRefinedPriceData?.sellPrice || 0;

      // IDs dos itens (com ou sem encantamento)
      const rawId = itemIdMap?.raw?.[tier] || getEnchantedItemId(resource.raw[tier], tierSupportsEnchantment(tier) ? enchantLevel : 0);
      const refinedId = itemIdMap?.refined?.[tier] || getEnchantedItemId(resource.refined[tier], tierSupportsEnchantment(tier) ? enchantLevel : 0);
      const prevRefinedId = itemIdMap?.refined?.[prevTier] || getEnchantedItemId(resource.refined[prevTier], tierSupportsEnchantment(prevTier) ? enchantLevel : 0);

      // Calcula lucro por unidade
      const profitData = calculateRefiningProfit({
        tier,
        rawPrice,
        previousTierPrice,
        refinedPrice,
        productionBonus,
        stationFee,
        useFocus
      });

      // Calcula totais baseados na quantidade
      const totalRawNeeded = recipe.raw * quantity;
      const totalPrevNeeded = recipe.previousTier * quantity;
      const totalRawCost = rawPrice * totalRawNeeded;
      const totalPrevCost = previousTierPrice * totalPrevNeeded;
      const totalMaterialCostQty = totalRawCost + totalPrevCost;
      const totalProfit = profitData.profit * quantity;
      const totalRevenue = refinedPrice * quantity;

      return {
        tier,
        rawId,
        refinedId,
        prevRefinedId,
        rawPrice,
        refinedPrice,
        previousTierPrice,
        recipe,
        ...profitData,
        // Cidades usadas
        buyCity: effectiveBuyCity,
        prevBuyCity: effectivePrevBuyCity,
        usedSellCity: effectiveSellCity,
        // Melhores preços (para comparação)
        bestRawPrice,
        bestPrevPrice,
        bestSellPrice: bestSellPriceData,
        // Quantidade
        quantity,
        totalRawNeeded,
        totalPrevNeeded,
        totalRawCost,
        totalPrevCost,
        totalMaterialCostQty,
        totalProfit,
        totalRevenue
      };
    });

    setResults(calculatedResults);
  };

  const resource = RESOURCE_TYPES[resourceType];
  const cityData = REFINING_CITIES[city];
  const hasBonus = cityData?.bonus === resourceType;
  const productionBonus = getProductionBonus(city, resourceType, useFocus);
  const rrr = calculateRRR(productionBonus);

  // Encontra o tier mais lucrativo
  const bestTier = results.reduce((best, current) => {
    if (!best || (current.profit > best.profit && current.profit > 0)) {
      return current;
    }
    return best;
  }, null);

  return (
    <div className="refining-calc">
      <div className="refining-header">
        <h2>Calculadora de Refino</h2>
        <p className="subtitle">Calcule o lucro de refino em tempo real</p>
      </div>

      {/* Configurações */}
      <div className="refining-config">
        {/* Linha 1: Recurso */}
        <div className="config-row">
          <div className="config-group resource-selector">
            <label>Recurso</label>
            <div className="resource-buttons">
              {Object.entries(RESOURCE_TYPES).map(([key, data]) => (
                <button
                  key={key}
                  className={`resource-btn ${resourceType === key ? 'active' : ''}`}
                  onClick={() => setResourceType(key)}
                  title={data.name}
                >
                  <img
                    src={getItemIconUrl(data.icon, 40)}
                    alt={data.name}
                    className="resource-icon"
                  />
                  <span>{data.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="config-group">
            <label>Encantamento</label>
            <div className="enchant-buttons">
              {ENCHANTMENT_LEVELS.map(level => (
                <button
                  key={level}
                  className={`enchant-btn ${enchantLevel === level ? 'active' : ''} enchant-${level}`}
                  onClick={() => setEnchantLevel(level)}
                >
                  {getEnchantmentLabel(level)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Linha 2: Cidades e configurações */}
        <div className="config-row">
          <div className="config-group">
            <label>Comprar em</label>
            <select
              value={buyCity}
              onChange={(e) => setBuyCity(e.target.value)}
              className="city-select"
            >
              <option value="auto">Auto (melhor preço)</option>
              {Object.keys(REFINING_CITIES).map(cityName => (
                <option key={cityName} value={cityName}>{cityName}</option>
              ))}
            </select>
          </div>

          <div className="config-group">
            <label>Refinar em</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="city-select"
            >
              {Object.keys(REFINING_CITIES).map(cityName => {
                const cityInfo = REFINING_CITIES[cityName];
                const isBonus = cityInfo.bonus === resourceType;
                return (
                  <option key={cityName} value={cityName}>
                    {cityName} {isBonus ? '(+40%)' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="config-group">
            <label>Vender em</label>
            <select
              value={sellCity}
              onChange={(e) => setSellCity(e.target.value)}
              className="city-select"
            >
              <option value="auto">Auto (melhor preço)</option>
              {Object.keys(REFINING_CITIES).map(cityName => (
                <option key={cityName} value={cityName}>{cityName}</option>
              ))}
            </select>
          </div>

          <div className="config-group">
            <label>Quantidade</label>
            <input
              type="number"
              min="1"
              max="9999"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(9999, parseInt(e.target.value) || 1)))}
              className="qty-input"
            />
          </div>
        </div>

        {/* Linha 3: Focus, Taxa e Atualizar */}
        <div className="config-row">
          <div className="config-group">
            <label>Focus</label>
            <button
              className={`focus-toggle ${useFocus ? 'active' : ''}`}
              onClick={() => setUseFocus(!useFocus)}
            >
              {useFocus ? <Zap size={18} /> : <ZapOff size={18} />}
              <span>{useFocus ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="config-group">
            <label>Taxa (silver/100)</label>
            <input
              type="number"
              min="0"
              max="9999"
              value={stationFee}
              onChange={(e) => setStationFee(Math.max(0, Math.min(9999, parseInt(e.target.value) || 0)))}
              className="tax-input"
            />
          </div>

          <div className="config-group">
            <label>&nbsp;</label>
            <button
              className="refresh-btn"
              onClick={fetchPrices}
              disabled={loading}
            >
              <RefreshCw size={18} className={loading ? 'spinning' : ''} />
              Atualizar
            </button>
          </div>
        </div>

        <div className="info-box">
          <div className="info-item">
            <span className="info-label">Bonus Total</span>
            <span className="info-value">{productionBonus}%</span>
          </div>
          <div className="info-item">
            <span className="info-label">Retorno (RRR)</span>
            <span className="info-value">{(rrr * 100).toFixed(1)}%</span>
          </div>
          <div className="info-item">
            <span className="info-label">Cidade Bônus</span>
            <span className={`info-value ${hasBonus ? 'bonus-active' : ''}`}>
              {hasBonus ? 'Sim' : 'Não'}
            </span>
          </div>
          {enchantLevel > 0 && (
            <div className="info-item">
              <span className="info-label">Encantamento</span>
              <span className="info-value enchant-active">.{enchantLevel}</span>
            </div>
          )}
        </div>
      </div>

      {loading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Buscando preços...</p>
        </div>
      )}

      {error && <div className="error">{error}</div>}

      {!loading && results.length > 0 && (
        <div className="refining-results">
          {/* Banner do Melhor Tier com detalhes */}
          {bestTier && bestTier.profit > 0 && (
            <div className="best-tier-details">
              <div className="best-tier-header">
                <TrendingUp size={24} />
                <div>
                  <h3>Melhor Opção: {bestTier.tier}{enchantLevel > 0 ? `.${enchantLevel}` : ''} {resource.refinedName}</h3>
                  <p className="best-profit">
                    Lucro: <strong>+{bestTier.profit.toLocaleString()}</strong> silver/un
                    {quantity > 1 && (
                      <span className="total-profit"> | Total ({quantity}x): <strong>+{bestTier.totalProfit.toLocaleString()}</strong></span>
                    )}
                  </p>
                </div>
              </div>

              <div className="best-tier-instructions">
                <div className="instruction-step">
                  <ShoppingCart size={16} />
                  <div>
                    <span className="step-label">1. Comprar materiais{quantity > 1 ? ` (para ${quantity} un)` : ''}:</span>
                    <div className="step-details">
                      <span>
                        <strong>{bestTier.totalRawNeeded}x Raw {bestTier.tier}{enchantLevel > 0 ? `.${enchantLevel}` : ''}</strong> em <strong>{bestTier.buyCity || 'N/A'}</strong> ({bestTier.rawPrice.toLocaleString()} cada = {bestTier.totalRawCost.toLocaleString()} total)
                      </span>
                      {bestTier.recipe.previousTier > 0 && (
                        <span>
                          <strong>{bestTier.totalPrevNeeded}x T{parseInt(bestTier.tier.slice(1)) - 1}{enchantLevel > 0 ? `.${enchantLevel}` : ''} refinado</strong> em <strong>{bestTier.prevBuyCity || 'N/A'}</strong> ({bestTier.previousTierPrice.toLocaleString()} cada = {bestTier.totalPrevCost.toLocaleString()} total)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="instruction-step">
                  <MapPin size={16} />
                  <div>
                    <span className="step-label">2. Refinar em:</span>
                    <span className="step-details">
                      <strong>{city}</strong> {hasBonus ? '(cidade bônus +40%)' : ''}
                    </span>
                  </div>
                </div>

                <div className="instruction-step">
                  <TrendingUp size={16} />
                  <div>
                    <span className="step-label">3. Vender em:</span>
                    <span className="step-details">
                      <strong>{bestTier.usedSellCity || 'N/A'}</strong> ({bestTier.refinedPrice.toLocaleString()} cada = {bestTier.totalRevenue.toLocaleString()} total)
                    </span>
                  </div>
                </div>

                <div className="instruction-step summary">
                  <AlertCircle size={16} />
                  <div>
                    <span className="step-label">Resumo:</span>
                    <span className="step-details">
                      Custo total: <strong>{bestTier.totalMaterialCostQty.toLocaleString()}</strong> |
                      Receita: <strong>{bestTier.totalRevenue.toLocaleString()}</strong> |
                      Lucro: <strong className="profit-green">+{bestTier.totalProfit.toLocaleString()}</strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Grid de Cards */}
          <div className="refining-cards">
            {results.map((result) => {
              const isBest = bestTier && result.tier === bestTier.tier && result.profit > 0;
              const hasData = result.rawPrice > 0 || result.refinedPrice > 0;

              return (
                <div
                  key={result.tier}
                  className={`refining-card ${result.isProfitable ? 'profitable' : 'unprofitable'} ${isBest ? 'best' : ''}`}
                >
                  {isBest && <div className="card-badge">Melhor</div>}

                  <div className="card-header">
                    <img
                      src={getItemIconUrl(result.refinedId, 50)}
                      alt={result.tier}
                      className="card-icon"
                    />
                    <div className="card-title">
                      <span className="tier-label">{result.tier}{enchantLevel > 0 ? `.${enchantLevel}` : ''}</span>
                      <span className="refined-name">{resource.refinedName}</span>
                    </div>
                  </div>

                  {!hasData ? (
                    <div className="no-price-data">
                      <AlertCircle size={16} />
                      <span>Sem dados de preço</span>
                    </div>
                  ) : (
                    <>
                      {/* Custos */}
                      <div className="card-section">
                        <div className="section-title">Custo para Produzir {quantity > 1 ? `(${quantity}x)` : ''}</div>
                        <div className="cost-items">
                          <div className="cost-item">
                            <img src={getItemIconUrl(result.rawId, 24)} alt="raw" />
                            <span className="cost-qty">{result.totalRawNeeded}x</span>
                            <span className="cost-price">{result.rawPrice.toLocaleString()}</span>
                            <span className="cost-city">({result.buyCity})</span>
                          </div>
                          {buyCity === 'auto' && result.bestRawPrice && (
                            <div className="city-note">
                              <MapPin size={12} />
                              <span>Menor preço encontrado</span>
                            </div>
                          )}

                          {result.recipe.previousTier > 0 && (
                            <>
                              <div className="cost-item">
                                <img src={getItemIconUrl(result.prevRefinedId, 24)} alt="prev" />
                                <span className="cost-qty">{result.totalPrevNeeded}x</span>
                                <span className="cost-price">{result.previousTierPrice.toLocaleString()}</span>
                                <span className="cost-city">({result.prevBuyCity})</span>
                              </div>
                            </>
                          )}
                        </div>

                        <div className="cost-total">
                          <span>Total materiais:</span>
                          <span>{result.totalMaterialCostQty.toLocaleString()}</span>
                        </div>
                        <div className="cost-effective">
                          <span>Efetivo (-{result.rrr}% RRR):</span>
                          <span>{(result.effectiveCost * quantity).toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Venda */}
                      <div className="card-section">
                        <div className="section-title">Venda</div>
                        <div className="sell-info">
                          <div className="sell-price-row">
                            <span>Preço em {result.usedSellCity}:</span>
                            <span className="sell-value">{result.refinedPrice.toLocaleString()}</span>
                          </div>
                          {sellCity === 'auto' && result.bestSellPrice && (
                            <div className="city-note sell">
                              <TrendingUp size={12} />
                              <span>Melhor preço encontrado</span>
                            </div>
                          )}
                          {quantity > 1 && (
                            <div className="sell-price-row total">
                              <span>Total ({quantity}x):</span>
                              <span className="sell-value">{result.totalRevenue.toLocaleString()}</span>
                            </div>
                          )}
                          <div className="sell-fee-row">
                            <span>Taxa mercado:</span>
                            <span className="fee-value">-{(result.marketFee * quantity).toLocaleString()}</span>
                          </div>
                          <div className="sell-fee-row">
                            <span>Taxa estação:</span>
                            <span className="fee-value">-{(result.stationFee * quantity).toLocaleString()}</span>
                          </div>
                        </div>
                      </div>

                      {/* Lucro */}
                      <div className={`card-profit ${result.profit >= 0 ? 'positive' : 'negative'}`}>
                        <span className="profit-label">Lucro {quantity > 1 ? `(${quantity}x)` : '/un'}</span>
                        <span className="profit-amount">
                          {result.totalProfit >= 0 ? '+' : ''}{result.totalProfit.toLocaleString()}
                          {result.isProfitable ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                        </span>
                      </div>

                      {quantity > 1 && (
                        <div className="profit-per-unit">
                          <span>Por unidade:</span>
                          <span>{result.profit >= 0 ? '+' : ''}{result.profit.toLocaleString()}</span>
                        </div>
                      )}

                      {useFocus && (
                        <div className="card-focus">
                          <span>Focus: {result.focusCost * quantity}</span>
                          {result.focusCost > 0 && (
                            <span className="focus-ratio">{result.profitPerFocus.toLocaleString()} silver/focus</span>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!loading && !error && results.length === 0 && (
        <div className="no-data">
          <p>Clique em "Atualizar" para buscar os preços atuais</p>
        </div>
      )}
    </div>
  );
}
