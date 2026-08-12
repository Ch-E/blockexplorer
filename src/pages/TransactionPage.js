import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import alchemy from '../alchemy';
import Breadcrumbs from '../components/Breadcrumbs';
import DetailRow from '../components/DetailRow';
import LoadingState from '../components/LoadingState';
import {
  formatEther,
  formatGwei,
  formatValue,
  isValidTxHash,
  shortenHash,
} from '../utils';

function TransactionPage() {
  const { txHash } = useParams();
  const [transaction, setTransaction] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadTransaction() {
      setIsLoading(true);

      if (!isValidTxHash(txHash)) {
        setError('Invalid transaction hash.');
        setTransaction(null);
        setReceipt(null);
        setIsLoading(false);
        return;
      }

      try {
        const [tx, txReceipt] = await Promise.all([
          alchemy.core.getTransaction(txHash),
          alchemy.core.getTransactionReceipt(txHash),
        ]);

        if (!tx) {
          setError('Transaction not found.');
          setTransaction(null);
          setReceipt(null);
          return;
        }

        setTransaction(tx);
        setReceipt(txReceipt);
        setError('');
      } catch (e) {
        setError('Unable to load transaction details.');
        setTransaction(null);
        setReceipt(null);
      } finally {
        setIsLoading(false);
      }
    }

    loadTransaction();
  }, [txHash]);

  if (isLoading) {
    return <LoadingState message="Loading transaction…" />;
  }

  if (error) {
    return <p className="inline-error">{error}</p>;
  }

  if (!transaction) {
    return null;
  }

  const statusLabel =
    receipt?.status === 1 ? 'Success' : receipt?.status === 0 ? 'Failed' : 'Pending / Unknown';

  return (
    <section className="page-section">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          ...(transaction.blockNumber != null
            ? [{ label: `Block ${transaction.blockNumber}`, to: `/block/${transaction.blockNumber}` }]
            : []),
          { label: shortenHash(transaction.hash) },
        ]}
      />

      <h2>Transaction</h2>
      <p className="subtitle mono">{transaction.hash}</p>

      <div className="card">
        <DetailRow label="Status">
          <span className={`status-pill status-${receipt?.status === 1 ? 'success' : receipt?.status === 0 ? 'failed' : 'pending'}`}>
            {statusLabel}
          </span>
        </DetailRow>
        <DetailRow label="Block">
          {transaction.blockNumber != null ? (
            <Link className="drill-link" to={`/block/${transaction.blockNumber}`}>
              {formatValue(transaction.blockNumber)}
            </Link>
          ) : (
            'Pending'
          )}
        </DetailRow>
        <DetailRow label="Transaction Index">
          {formatValue(transaction.transactionIndex ?? receipt?.transactionIndex)}
        </DetailRow>
        <DetailRow label="From">
          {transaction.from ? (
            <Link className="mono drill-link" to={`/address/${transaction.from}`}>
              {formatValue(transaction.from)}
            </Link>
          ) : (
            'N/A'
          )}
        </DetailRow>
        <DetailRow label="To">
          {transaction.to ? (
            <Link className="mono drill-link" to={`/address/${transaction.to}`}>
              {formatValue(transaction.to)}
            </Link>
          ) : (
            <span>Contract creation</span>
          )}
        </DetailRow>
        {receipt?.contractAddress && (
          <DetailRow label="Contract Address">
            <Link className="mono drill-link" to={`/address/${receipt.contractAddress}`}>
              {formatValue(receipt.contractAddress)}
            </Link>
          </DetailRow>
        )}
        <DetailRow label="Value">{formatEther(transaction.value)}</DetailRow>
        <DetailRow label="Nonce">{formatValue(transaction.nonce)}</DetailRow>
        <DetailRow label="Gas Limit">{formatValue(transaction.gasLimit)}</DetailRow>
        <DetailRow label="Gas Used">{formatValue(receipt?.gasUsed)}</DetailRow>
        <DetailRow label="Gas Price">{formatGwei(transaction.gasPrice)}</DetailRow>
        <DetailRow label="Max Fee Per Gas">{formatGwei(transaction.maxFeePerGas)}</DetailRow>
        <DetailRow label="Max Priority Fee">
          {formatGwei(transaction.maxPriorityFeePerGas)}
        </DetailRow>
        <DetailRow label="Effective Gas Price">
          {formatGwei(receipt?.effectiveGasPrice)}
        </DetailRow>
        <DetailRow label="Type">{formatValue(transaction.type)}</DetailRow>
        <DetailRow label="Input Data">
          <span className="mono input-data" title={transaction.data}>
            {transaction.data && transaction.data !== '0x'
              ? `${transaction.data.slice(0, 66)}${transaction.data.length > 66 ? '…' : ''}`
              : 'None'}
          </span>
        </DetailRow>
      </div>

      {receipt?.logs?.length > 0 && (
        <div className="subsection">
          <h3>Event Logs ({receipt.logs.length})</h3>
          <div className="card list-card">
            {receipt.logs.map((log, index) => (
              <article key={`${log.transactionHash}-${log.logIndex}`} className="list-item">
                <div className="list-item-header">
                  <strong>Log #{index}</strong>
                  <span className="muted">Index {formatValue(log.logIndex)}</span>
                </div>
                <DetailRow label="Address">
                  <Link className="mono drill-link" to={`/address/${log.address}`}>
                    {shortenHash(log.address)}
                  </Link>
                </DetailRow>
                <DetailRow label="Topics">{formatValue(log.topics?.length)}</DetailRow>
                {log.topics?.[0] && (
                  <DetailRow label="Topic 0">
                    <span className="mono" title={log.topics[0]}>
                      {shortenHash(log.topics[0])}
                    </span>
                  </DetailRow>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default TransactionPage;
