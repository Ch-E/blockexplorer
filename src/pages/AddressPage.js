import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import alchemy from '../alchemy';
import AddressLabel from '../components/AddressLabel';
import Breadcrumbs from '../components/Breadcrumbs';
import DetailRow from '../components/DetailRow';
import LoadingState from '../components/LoadingState';
import { getAddressLabel } from '../labels';
import { fetchAddressTransfers } from '../transfers';
import {
  formatEther,
  formatTransferValue,
  formatValue,
  isValidAddress,
  shortenHash,
} from '../utils';

function AddressPage() {
  const { address } = useParams();
  const [balance, setBalance] = useState(null);
  const [transfers, setTransfers] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const label = getAddressLabel(address);

  useEffect(() => {
    async function loadAddress() {
      setIsLoading(true);

      if (!isValidAddress(address)) {
        setError('Invalid Ethereum address.');
        setBalance(null);
        setTransfers([]);
        setIsLoading(false);
        return;
      }

      try {
        const [ethBalance, results] = await Promise.all([
          alchemy.core.getBalance(address),
          fetchAddressTransfers(address),
        ]);

        setBalance(ethBalance);
        setTransfers(results);
        setError('');
      } catch (e) {
        setError('Unable to load address details.');
        setBalance(null);
        setTransfers([]);
      } finally {
        setIsLoading(false);
      }
    }

    loadAddress();
  }, [address]);

  if (isLoading) {
    return <LoadingState message="Loading address…" />;
  }

  if (error) {
    return <p className="inline-error">{error}</p>;
  }

  return (
    <section className="page-section">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: label?.name || shortenHash(address) },
        ]}
      />

      <h2>Address</h2>
      <p className="subtitle mono">{address}</p>

      {label && (
        <p className="entity-banner">
          <span className={`entity-pill tag-${label.tags[0]}`}>{label.name}</span>
          <span className="muted">Tags: {label.tags.join(', ')}</span>
        </p>
      )}

      <div className="action-row">
        <Link className="address-button action-link" to={`/trace/${address}`}>
          Trace hops
        </Link>
      </div>

      <div className="card">
        <DetailRow label="Label">
          {label ? label.name : 'Unknown / unlabeled'}
        </DetailRow>
        <DetailRow label="Balance">{formatEther(balance)}</DetailRow>
        <DetailRow label="Recent Transfers">{formatValue(transfers.length)}</DetailRow>
      </div>

      <div className="subsection">
        <h3>Recent Transfers</h3>

        {transfers.length === 0 ? (
          <p className="empty-state">No transactions found for this address.</p>
        ) : (
          <div className="card transfers-card">
            <div className="transfers-list">
              {transfers.map((transfer) => (
                <article
                  key={`${transfer.hash}-${transfer.uniqueId || transfer.category}-${transfer.direction}`}
                  className="transfer-item"
                >
                  <div className="transfer-header">
                    <span className={`direction direction-${transfer.direction}`}>
                      {transfer.direction === 'in' ? 'IN' : 'OUT'}
                    </span>
                    <span className="transfer-category">{transfer.category}</span>
                    <Link className="mono drill-link" to={`/tx/${transfer.hash}`} title={transfer.hash}>
                      {shortenHash(transfer.hash)}
                    </Link>
                  </div>
                  <DetailRow label="From">
                    <AddressLabel address={transfer.from} />
                  </DetailRow>
                  <DetailRow label="To">
                    <AddressLabel address={transfer.to} />
                  </DetailRow>
                  <DetailRow label="Value">{formatTransferValue(transfer)}</DetailRow>
                  <DetailRow label="Block">
                    <Link className="drill-link" to={`/block/${parseInt(transfer.blockNum, 16)}`}>
                      {parseInt(transfer.blockNum, 16)}
                    </Link>
                  </DetailRow>
                  <DetailRow label="Time">
                    {transfer.metadata?.blockTimestamp
                      ? new Date(transfer.metadata.blockTimestamp).toLocaleString()
                      : 'N/A'}
                  </DetailRow>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default AddressPage;
