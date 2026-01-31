import { useState, useEffect, useRef } from 'react';
import { getPrices, CITIES, formatTimeAgo } from '../services/albionApi';
import { ITEMS, getItemIconUrl, searchItems, TIERS, getTierFromId } from '../data/items';

export default function MarketPrice() {
  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [suggestions, setSuggestions] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [prices, setPrices] = useState(null);
  const [error, setError] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  // Busca sugestões quando digita ou muda o filtro de tier
  useEffect(() => {
    if (searchTerm.length >= 2) {
      const results = searchItems(searchTerm, tierFilter);
      setSuggestions(results);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchTerm, tierFilter]);

  // Fecha sugestões ao clicar fora
  useEffect(() => {
    function handleClickOutside(e) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target) &&
        !inputRef.current.contains(e.target)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Busca preços do item selecionado
  const fetchPrices = async (item) => {
    setLoading(true);
    setError(null);
    setPrices(null);

    try {
      const allCities = Object.values(CITIES);
      const priceData = await getPrices([item.id], allCities, 1);

      if (!priceData || priceData.length === 0) {
        setError('Nenhum preço encontrado para este item');
        setLoading(false);
        return;
      }

      // Organizar preços por cidade
      const cityPrices = priceData.map(p => ({
        city: p.city,
        sellPrice: p.sell_price_min || 0,
        sellDate: p.sell_price_min_date,
        buyPrice: p.buy_price_max || 0,
        buyDate: p.buy_price_max_date,
      }));

      // Ordenar por menor preço de venda (onde comprar mais barato)
      cityPrices.sort((a, b) => {
        if (a.sellPrice === 0) return 1;
        if (b.sellPrice === 0) return -1;
        return a.sellPrice - b.sellPrice;
      });

      setPrices(cityPrices);
    } catch (err) {
      setError('Erro ao buscar preços. Tente novamente.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectItem = (item) => {
    setSelectedItem(item);
    setSearchTerm(item.name);
    setShowSuggestions(false);
    fetchPrices(item);
  };

  const handleInputFocus = () => {
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  // Encontra melhor e pior preço
  const getBestPrice = () => {
    if (!prices) return null;
    const withSell = prices.filter(p => p.sellPrice > 0);
    return withSell.length > 0 ? withSell[0] : null;
  };

  const getWorstPrice = () => {
    if (!prices) return null;
    const withSell = prices.filter(p => p.sellPrice > 0);
    return withSell.length > 0 ? withSell[withSell.length - 1] : null;
  };

  const bestPrice = getBestPrice();
  const worstPrice = getWorstPrice();
  const priceDiff = bestPrice && worstPrice ? worstPrice.sellPrice - bestPrice.sellPrice : 0;

  return (
    <div className="market-price">
      {/* Header com busca */}
      <div className="search-section">
        <h2>Market Prices</h2>
        <p className="subtitle">Busque qualquer item para ver os preços em todas as cidades</p>

        <div className="search-container">
          <div className="search-input-wrapper">
            <select
              className="tier-select"
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
            >
              <option value="all">Todos Tiers</option>
              {TIERS.map(tier => (
                <option key={tier} value={tier}>{tier}</option>
              ))}
            </select>
            <input
              ref={inputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={handleInputFocus}
              placeholder="Digite o nome do item..."
              className="search-input"
            />
            {searchTerm && (
              <button
                className="clear-btn"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedItem(null);
                  setPrices(null);
                }}
              >
                x
              </button>
            )}
          </div>

          {/* Sugestões */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="suggestions" ref={suggestionsRef}>
              {suggestions.map((item) => (
                <div
                  key={item.id}
                  className="suggestion-item"
                  onClick={() => handleSelectItem(item)}
                >
                  <img
                    src={getItemIconUrl(item.id, 40)}
                    alt={item.name}
                    className="suggestion-icon"
                    onError={(e) => e.target.style.display = 'none'}
                  />
                  <div className="suggestion-info">
                    <span className="suggestion-name">
                      <span className="tier-badge">{getTierFromId(item.id)}</span>
                      {item.name}
                    </span>
                    <span className="suggestion-category">{item.category} / {item.subcategory}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Buscando preços...</p>
        </div>
      )}

      {/* Erro */}
      {error && <div className="error">{error}</div>}

      {/* Resultado */}
      {selectedItem && prices && !loading && (
        <div className="results-section">
          {/* Card do item selecionado */}
          <div className="item-header">
            <img
              src={getItemIconUrl(selectedItem.id, 100)}
              alt={selectedItem.name}
              className="item-icon-large"
              onError={(e) => e.target.src = 'https://render.albiononline.com/v1/item/T4_BAG.png'}
            />
            <div className="item-details">
              <h3>
                <span className="tier-badge large">{getTierFromId(selectedItem.id)}</span>
                {selectedItem.name}
              </h3>
              <span className="item-id">{selectedItem.id}</span>
              <span className="item-category">{selectedItem.category} / {selectedItem.subcategory}</span>
            </div>
            {priceDiff > 0 && (
              <div className="price-diff-badge">
                <span className="diff-label">Diferença entre cidades</span>
                <span className="diff-value">+{priceDiff.toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* Grid de cidades */}
          <div className="cities-grid">
            {prices.map((cityData, index) => {
              const isBest = bestPrice && cityData.city === bestPrice.city && cityData.sellPrice > 0;
              const isWorst = worstPrice && cityData.city === worstPrice.city && cityData.sellPrice > 0 && prices.filter(p => p.sellPrice > 0).length > 1;

              return (
                <div
                  key={cityData.city}
                  className={`city-card ${isBest ? 'best' : ''} ${isWorst ? 'worst' : ''}`}
                >
                  {isBest && <div className="badge best-badge">Mais Barato</div>}
                  {isWorst && <div className="badge worst-badge">Mais Caro</div>}

                  <h4 className="city-name">{cityData.city}</h4>

                  <div className="price-row">
                    <div className="price-block sell">
                      <span className="price-label">Venda (Sell Order)</span>
                      <span className="price-value">
                        {cityData.sellPrice > 0 ? cityData.sellPrice.toLocaleString() : '-'}
                      </span>
                      {cityData.sellPrice > 0 && (
                        <span className="price-time">{formatTimeAgo(cityData.sellDate)}</span>
                      )}
                    </div>

                    <div className="price-block buy">
                      <span className="price-label">Compra (Buy Order)</span>
                      <span className="price-value">
                        {cityData.buyPrice > 0 ? cityData.buyPrice.toLocaleString() : '-'}
                      </span>
                      {cityData.buyPrice > 0 && (
                        <span className="price-time">{formatTimeAgo(cityData.buyDate)}</span>
                      )}
                    </div>
                  </div>

                  {cityData.sellPrice > 0 && cityData.buyPrice > 0 && (
                    <div className="spread">
                      Spread: {((cityData.sellPrice - cityData.buyPrice) / cityData.sellPrice * 100).toFixed(1)}%
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Items populares quando não há busca */}
      {!selectedItem && !loading && (
        <div className="popular-section">
          <h3>Items Populares</h3>
          <div className="popular-grid">
            {ITEMS.slice(0, 12).map((item) => (
              <div
                key={item.id}
                className="popular-item"
                onClick={() => handleSelectItem(item)}
              >
                <img
                  src={getItemIconUrl(item.id, 60)}
                  alt={item.name}
                  className="popular-icon"
                  onError={(e) => e.target.style.opacity = '0.3'}
                />
                <span className="popular-name">
                  <span className="tier-badge small">{getTierFromId(item.id)}</span>
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
