import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import alchemy from '../alchemy';
import Breadcrumbs from '../components/Breadcrumbs';
import DetailRow from '../components/DetailRow';
import LoadingState from '../components/LoadingState';
import {
  formatDate,
  formatEther,
  formatGwei,
  formatValue,
  shortenHash,
} from '../utils';

const TX_PAGE_SIZE = 20;

function BlockPage() {
  const { blockId } = useParams();
  const [block, setBlock] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [txPage, setTxPage] = useState(0);

  useEffect(() => {
    async function loadBlock() {
      setIsLoading(true);
      setTxPage(0);

      try {
        const parsed = Number(blockId);
        const target = Number.isInteger(parsed) ? parsed : blockId;
        const result = await alchemy.core.getBlockWithTransactions(target);

        if (!result) {
          setError('Block not found.');
          setBlock(null);
          return;
        }

        setBlock(result);
        setError('');
      } catch (e) {
        setError('Unable to load block details.');
        setBlock(null);
      } finally {
        setIsLoading(false);
      }
    }

    loadBlock();
  }, [blockId]);

  const transactions = block?.transactions || [];
  const totalPages = Math.max(1, Math.ceil(transactions.length / TX_PAGE_SIZE));
  const pageTransactions = transactions.slice(
    txPage * TX_PAGE_SIZE,
    txPage * TX_PAGE_SIZE + TX_PAGE_SIZE
  );

  if (isLoading) {
    return <LoadingState message="Loading block…" />;
  }

  if (error) {
    return <p className="inline-error">{error}</p>;
  }

  if (!block) {
    return null;
  }

  return (
    <section className="page-section">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: `Block ${block.number}` },
        ]}
      />

      <h2>Block {formatValue(block.number)}</h2>
      <p className="subtitle">Block details and transaction browser</p>

      <div className="card">
        <DetailRow label="Hash">
          <span className="mono">{formatValue(block.hash)}</span>
        </DetailRow>
        <DetailRow label="Parent Hash">
          {block.parentHash ? (
            <Link className="mono drill-link" to={`/block/${block.number - 1}`} title={block.parentHash}>
              {shortenHash(block.parentHash)}
            </Link>
          ) : (
            'N/A'
          )}
        </DetailRow>
        <DetailRow label="Timestamp">{formatDate(block.timestamp)}</DetailRow>
        <DetailRow label="Miner">
          {block.miner ? (
            <Link className="mono drill-link" to={`/address/${block.miner}`}>
              {formatValue(block.miner)}
            </Link>
          ) : (
            'N/A'
          )}
        </DetailRow>
        <DetailRow label="Transactions">{formatValue(transactions.length)}</DetailRow>
        <DetailRow label="Gas Used">{formatValue(block.gasUsed)}</DetailRow>
        <DetailRow label="Gas Limit">{formatValue(block.gasLimit)}</DetailRow>
        <DetailRow label="Base Fee Per Gas">{formatGwei(block.baseFeePerGas)}</DetailRow>
        <DetailRow label="Difficulty">{formatValue(block.difficulty)}</DetailRow>
        <DetailRow label="Nonce">
          <span className="mono">{formatValue(block.nonce)}</span>
        </DetailRow>
      </div>

      <div className="subsection">
        <div className="subsection-header">
          <h3>Transactions</h3>
          <span className="muted">
            Showing {transactions.length === 0 ? 0 : txPage * TX_PAGE_SIZE + 1}
            –
            {Math.min((txPage + 1) * TX_PAGE_SIZE, transactions.length)} of{' '}
            {transactions.length}
          </span>
        </div>

        {transactions.length === 0 ? (
          <p className="empty-state">This block has no transactions.</p>
        ) : (
          <>
            <div className="card list-card">
              {pageTransactions.map((tx, index) => {
                const absoluteIndex = txPage * TX_PAGE_SIZE + index;
                const hash = typeof tx === 'string' ? tx : tx.hash;

                return (
                  <Link key={hash} to={`/tx/${hash}`} className="list-link">
                    <article className="list-item compact">
                      <div className="list-item-header">
                        <strong>Tx #{absoluteIndex}</strong>
                        <span className="mono" title={hash}>
                          {shortenHash(hash)}
                        </span>
                      </div>
                      {typeof tx !== 'string' && (
                        <>
                          <DetailRow label="From">
                            <span className="mono" title={tx.from}>
                              {shortenHash(tx.from)}
                            </span>
                          </DetailRow>
                          <DetailRow label="To">
                            <span className="mono" title={tx.to}>
                              {shortenHash(tx.to)}
                            </span>
                          </DetailRow>
                          <DetailRow label="Value">{formatEther(tx.value)}</DetailRow>
                        </>
                      )}
                    </article>
                  </Link>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="pager">
                <button
                  type="button"
                  className="pager-button"
                  disabled={txPage === 0}
                  onClick={() => setTxPage((page) => Math.max(0, page - 1))}
                >
                  Previous
                </button>
                <span className="muted">
                  Page {txPage + 1} of {totalPages}
                </span>
                <button
                  type="button"
                  className="pager-button"
                  disabled={txPage >= totalPages - 1}
                  onClick={() => setTxPage((page) => Math.min(totalPages - 1, page + 1))}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default BlockPage;
