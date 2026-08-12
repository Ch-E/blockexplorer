import { useState } from 'react';
import { Link, Route, Switch, useHistory } from 'react-router-dom';

import './App.css';
import AddressPage from './pages/AddressPage';
import BlockPage from './pages/BlockPage';
import HomePage from './pages/HomePage';
import TracePage from './pages/TracePage';
import TransactionPage from './pages/TransactionPage';
import { isValidAddress, isValidTxHash } from './utils';

function SearchBar() {
  const history = useHistory();
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    const value = query.trim();

    if (isValidTxHash(value)) {
      setError('');
      history.push(`/tx/${value}`);
      return;
    }

    if (isValidAddress(value)) {
      setError('');
      history.push(`/address/${value}`);
      return;
    }

    if (/^\d+$/.test(value)) {
      setError('');
      history.push(`/block/${value}`);
      return;
    }

    setError('Enter a block number, transaction hash, or address.');
  }

  return (
    <form className="address-form search-form" onSubmit={handleSubmit}>
      <input
        type="text"
        className="address-input mono"
        placeholder="Search block #, tx hash, or address"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        spellCheck={false}
        autoComplete="off"
        aria-label="Search block, transaction, or address"
      />
      <button type="submit" className="address-button">
        Search
      </button>
      {error && <p className="address-error search-error">{error}</p>}
    </form>
  );
}

function App() {
  return (
    <div className="App">
      <header className="app-header">
        <Link to="/" className="brand-link">
          <h1>Ethereum Block Explorer</h1>
        </Link>
        <p className="subtitle">Browse recent blocks, transactions, and addresses</p>
        <nav className="app-nav">
          <Link to="/">Blocks</Link>
          <Link to="/trace">Hop Tracer</Link>
        </nav>
        <SearchBar />
      </header>

      <Switch>
        <Route exact path="/" component={HomePage} />
        <Route path="/block/:blockId" component={BlockPage} />
        <Route path="/tx/:txHash" component={TransactionPage} />
        <Route path="/address/:address" component={AddressPage} />
        <Route exact path="/trace" component={TracePage} />
        <Route path="/trace/:address" component={TracePage} />
        <Route>
          <p className="inline-error">Page not found.</p>
        </Route>
      </Switch>
    </div>
  );
}

export default App;
