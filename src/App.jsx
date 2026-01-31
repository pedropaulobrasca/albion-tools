import MarketPrice from './components/MarketPrice';

function App() {
  return (
    <div className="container">
      <header className="app-header">
        <h1>Albion Market</h1>
        <p className="tagline">Preços em tempo real de todas as cidades</p>
      </header>

      <MarketPrice />

      <footer className="app-footer">
        <p>
          Dados via{' '}
          <a
            href="https://www.albion-online-data.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Albion Data Project
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
