import { useEffect, useState } from 'react';
import { Link, useHistory, useParams } from 'react-router-dom';

import Breadcrumbs from '../components/Breadcrumbs';
import DetailRow from '../components/DetailRow';
import HopGraph from '../components/HopGraph';
import LoadingState from '../components/LoadingState';
import { listKnownLabels } from '../labels';
import { buildHopGraph } from '../tracing/buildHopGraph';
import { isValidAddress, shortenHash } from '../utils';

function TracePage() {
  const { address: routeAddress } = useParams();
  const history = useHistory();
  const [addressInput, setAddressInput] = useState(routeAddress || '');
  const [maxHops, setMaxHops] = useState(2);
  const [graph, setGraph] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (routeAddress) {
      setAddressInput(routeAddress);
    }
  }, [routeAddress]);

  useEffect(() => {
    async function runTrace() {
      if (!routeAddress) {
        setGraph(null);
        setError('');
        return;
      }

      if (!isValidAddress(routeAddress)) {
        setError('Enter a valid Ethereum address to trace.');
        setGraph(null);
        return;
      }

      setIsLoading(true);
      setError('');

      try {
        const result = await buildHopGraph(routeAddress, { maxHops });
        setGraph(result);
      } catch (e) {
        setError('Unable to build hop graph for that address.');
        setGraph(null);
      } finally {
        setIsLoading(false);
      }
    }

    runTrace();
  }, [routeAddress, maxHops]);

  function handleSubmit(event) {
    event.preventDefault();
    const value = addressInput.trim();

    if (!isValidAddress(value)) {
      setError('Enter a valid Ethereum address to trace.');
      return;
    }

    history.push(`/trace/${value}`);
  }

  function handleSelectNode(node) {
    history.push(`/address/${node.address}`);
  }

  const knownLabels = listKnownLabels().slice(0, 12);

  return (
    <section className="page-section page-section-wide">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Hop Tracer', to: '/trace' },
          ...(routeAddress
            ? [{ label: shortenHash(routeAddress) }]
            : []),
        ]}
      />

      <h2>Transaction Hop Tracer</h2>
      <p className="subtitle">
        Walk recent transfers outward from a seed address and highlight labeled entities
      </p>

      <form className="address-form search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="address-input mono"
          placeholder="Seed address 0x..."
          value={addressInput}
          onChange={(event) => setAddressInput(event.target.value)}
          spellCheck={false}
          autoComplete="off"
          aria-label="Seed address for hop tracing"
        />
        <label className="hop-depth-control">
          Hops
          <select
            value={maxHops}
            onChange={(event) => setMaxHops(Number(event.target.value))}
            aria-label="Maximum hop depth"
          >
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
          </select>
        </label>
        <button type="submit" className="address-button" disabled={isLoading}>
          {isLoading ? 'Tracing…' : 'Trace'}
        </button>
      </form>

      {error && <p className="inline-error">{error}</p>}
      {isLoading && <LoadingState message="Building hop graph from recent transfers…" />}

      {!routeAddress && !isLoading && (
        <div className="card">
          <div className="list-item-header">
            <strong>Try a labeled seed</strong>
            <span className="muted">Click to trace</span>
          </div>
          {knownLabels.map((item) => (
            <Link
              key={item.address}
              className="list-link"
              to={`/trace/${item.address}`}
            >
              <div className="row">
                <span>
                  <span className={`entity-pill tag-${item.tags[0]}`}>{item.name}</span>
                </span>
                <strong className="mono">{shortenHash(item.address)}</strong>
              </div>
            </Link>
          ))}
        </div>
      )}

      {graph && !isLoading && (
        <>
          <div className="card">
            <DetailRow label="Seed">
              <Link className="mono drill-link" to={`/address/${graph.seed}`}>
                {graph.seed}
              </Link>
            </DetailRow>
            <DetailRow label="Nodes">{graph.summary.nodeCount}</DetailRow>
            <DetailRow label="Edges">{graph.summary.edgeCount}</DetailRow>
            <DetailRow label="Labeled entities">{graph.summary.labeledCount}</DetailRow>
            <DetailRow label="Exchange hits">{graph.summary.exchangeCount}</DetailRow>
            <DetailRow label="Mixer hits">{graph.summary.mixerCount}</DetailRow>
          </div>

          {graph.summary.labeledHits.length > 0 && (
            <div className="subsection">
              <h3>Attribution hits</h3>
              <div className="card">
                {graph.summary.labeledHits.map((node) => (
                  <div key={node.address} className="row">
                    <span>
                      <span className={`entity-pill tag-${node.label.tags[0]}`}>
                        {node.label.name}
                      </span>
                      <span className="muted"> hop {node.hop}</span>
                    </span>
                    <strong>
                      <Link className="mono drill-link" to={`/address/${node.address}`}>
                        {shortenHash(node.address)}
                      </Link>
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="subsection">
            <h3>Graph</h3>
            <HopGraph graph={graph} onSelectNode={handleSelectNode} />
          </div>
        </>
      )}
    </section>
  );
}

export default TracePage;
