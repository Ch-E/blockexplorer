import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import alchemy from '../alchemy';
import Breadcrumbs from '../components/Breadcrumbs';
import DetailRow from '../components/DetailRow';
import LoadingState from '../components/LoadingState';
import {
  formatEther,
  formatTransferValue,
  formatValue,
  isValidAddress,
  shortenHash,
} from '../utils';

const TRANSFER_CATEGORIES = ['external', 'erc20', 'erc721', 'erc1155'];

async function fetchAddressTransfers(address) {
  const sharedParams = {
    fromBlock: '0x0',
    category: TRANSFER_CATEGORIES,
    withMetadata: true,
    excludeZeroValue: false,
    maxCount: 50,
    order: 'desc',
  };

  const [outbound, inbound] = await Promise.all([
    alchemy.core.getAssetTransfers({ ...sharedParams, fromAddress: address }),
    alchemy.core.getAssetTransfers({ ...sharedParams, toAddress: address }),
  ]);

  const transfers = [
    ...outbound.transfers.map((transfer) => ({ ...transfer, direction: 'out' })),
    ...inbound.transfers.map((transfer) => ({ ...transfer, direction: 'in' })),
  ];

  const seen = new Set();
  return transfers
    .filter((transfer) => {
      const key = `${transfer.hash}-${transfer.uniqueId || transfer.category}-${transfer.from}-${transfer.to}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    })
    .sort((a, b) => {
      const blockA = parseInt(a.blockNum, 16);
      const blockB = parseInt(b.blockNum, 16);
      return blockB - blockA;
    });
}

function AddressPage() {
  const { address } = useParams();
  const [balance, setBalance] = useState(null);
  const [transfers, setTransfers] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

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
          { label: shortenHash(address) },
        ]}
      />

      <h2>Address</h2>
      <p className="subtitle mono">{address}</p>

      <div className="card">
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
                    {transfer.from ? (
                      <Link className="mono drill-link" to={`/address/${transfer.from}`} title={transfer.from}>
                        {shortenHash(transfer.from)}
                      </Link>
                    ) : (
                      'N/A'
                    )}
                  </DetailRow>
                  <DetailRow label="To">
                    {transfer.to ? (
                      <Link className="mono drill-link" to={`/address/${transfer.to}`} title={transfer.to}>
                        {shortenHash(transfer.to)}
                      </Link>
                    ) : (
                      'N/A'
                    )}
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
