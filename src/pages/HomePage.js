import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import alchemy from '../alchemy';
import DetailRow from '../components/DetailRow';
import LoadingState from '../components/LoadingState';
import { formatDate, formatValue, shortenHash } from '../utils';

const RECENT_BLOCK_COUNT = 10;

function HomePage() {
  const [blocks, setBlocks] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadRecentBlocks() {
      setIsLoading(true);

      try {
        const latestBlockNumber = await alchemy.core.getBlockNumber();
        const blockNumbers = Array.from(
          { length: RECENT_BLOCK_COUNT },
          (_, index) => latestBlockNumber - index
        ).filter((number) => number >= 0);

        const recentBlocks = await Promise.all(
          blockNumbers.map((number) => alchemy.core.getBlock(number))
        );

        setBlocks(recentBlocks.filter(Boolean));
        setError('');
      } catch (e) {
        setError('Unable to load recent blocks. Check your API key and network settings.');
        setBlocks([]);
      } finally {
        setIsLoading(false);
      }
    }

    loadRecentBlocks();
  }, []);

  return (
    <section className="page-section">
      <h2>Latest Blocks</h2>
      <p className="subtitle">Click a block to inspect its details and transactions</p>

      {isLoading && <LoadingState message="Loading recent blocks…" />}
      {error && <p className="inline-error">{error}</p>}

      {!isLoading && !error && (
        <div className="card list-card">
          {blocks.map((block) => (
            <Link
              key={block.number}
              to={`/block/${block.number}`}
              className="list-link"
            >
              <article className="list-item">
                <div className="list-item-header">
                  <strong>Block {formatValue(block.number)}</strong>
                  <span className="muted">{formatDate(block.timestamp)}</span>
                </div>
                <DetailRow label="Hash">
                  <span className="mono" title={block.hash}>
                    {shortenHash(block.hash)}
                  </span>
                </DetailRow>
                <DetailRow label="Miner">
                  <span className="mono" title={block.miner}>
                    {shortenHash(block.miner)}
                  </span>
                </DetailRow>
                <DetailRow label="Transactions">
                  {formatValue(block.transactions?.length)}
                </DetailRow>
                <DetailRow label="Gas Used">{formatValue(block.gasUsed)}</DetailRow>
              </article>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default HomePage;
