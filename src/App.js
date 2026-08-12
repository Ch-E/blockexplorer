import { Alchemy, Network, Utils } from 'alchemy-sdk';
import { useEffect, useState } from 'react';

import './App.css';

// Refer to the README doc for more information about using API
// keys in client-side code. You should never do this in production
// level code.
const settings = {
  apiKey: process.env.REACT_APP_ALCHEMY_API_KEY,
  network: Network.ETH_MAINNET,
};


// In this week's lessons we used ethers.js. Here we are using the
// Alchemy SDK is an umbrella library with several different packages.
//
// You can read more about the packages here:
//   https://docs.alchemy.com/reference/alchemy-sdk-api-surface-overview#api-surface
const alchemy = new Alchemy(settings);

const ADDRESS_REGEX = /^0x[a-fA-F0-9]{40}$/;
const TRANSFER_CATEGORIES = ['external', 'erc20', 'erc721', 'erc1155'];

function formatDate(unixTimestamp) {
  if (!unixTimestamp) {
    return 'N/A';
  }

  return new Date(unixTimestamp * 1000).toLocaleString();
}

function formatValue(value) {
  if (value === null || value === undefined) {
    return 'N/A';
  }

  if (typeof value === 'object' && typeof value.toString === 'function') {
    return value.toString();
  }

  return String(value);
}

function formatTransferValue(transfer) {
  if (transfer.value !== null && transfer.value !== undefined) {
    return `${transfer.value} ${transfer.asset || 'ETH'}`;
  }

  if (transfer.rawContract?.value) {
    try {
      const decimals = transfer.rawContract.decimal
        ? parseInt(transfer.rawContract.decimal, 16) || 18
        : 18;
      return `${Utils.formatUnits(transfer.rawContract.value, decimals)} ${transfer.asset || ''}`.trim();
    } catch (e) {
      return formatValue(transfer.rawContract.value);
    }
  }

  if (transfer.erc721TokenId || transfer.tokenId) {
    return `Token ID ${transfer.erc721TokenId || transfer.tokenId}`;
  }

  return 'N/A';
}

function shortenHash(hash) {
  if (!hash || hash.length < 12) {
    return formatValue(hash);
  }

  return `${hash.slice(0, 8)}…${hash.slice(-6)}`;
}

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

function App() {
  const [blockNumber, setBlockNumber] = useState();
  const [block, setBlock] = useState();
  const [error, setError] = useState('');
  const [addressInput, setAddressInput] = useState('');
  const [lookedUpAddress, setLookedUpAddress] = useState('');
  const [transfers, setTransfers] = useState([]);
  const [addressError, setAddressError] = useState('');
  const [isLoadingTransfers, setIsLoadingTransfers] = useState(false);

  useEffect(() => {
    async function loadBlock() {
      try {
        const latestBlockNumber = await alchemy.core.getBlockNumber();
        const latestBlock = await alchemy.core.getBlock(latestBlockNumber);

        setBlockNumber(latestBlockNumber);
        setBlock(latestBlock);
        setError('');
      } catch (e) {
        setError('Unable to load block data. Check your API key and network settings.');
      }
    }

    loadBlock();
  }, []);

  async function handleAddressLookup(event) {
    event.preventDefault();

    const address = addressInput.trim();

    if (!ADDRESS_REGEX.test(address)) {
      setAddressError('Enter a valid Ethereum address (0x followed by 40 hex characters).');
      setTransfers([]);
      setLookedUpAddress('');
      return;
    }

    setIsLoadingTransfers(true);
    setAddressError('');

    try {
      const results = await fetchAddressTransfers(address);
      setTransfers(results);
      setLookedUpAddress(address);
    } catch (e) {
      setAddressError('Unable to load transactions for that address. Try again.');
      setTransfers([]);
      setLookedUpAddress('');
    } finally {
      setIsLoadingTransfers(false);
    }
  }

  if (error) {
    return <div className="App error">{error}</div>;
  }

  return (
    <div className="App">
      <h1>Ethereum Block Explorer</h1>
      <p className="subtitle">Latest block details from Alchemy</p>

      <div className="card">
        <div className="row">
          <span>Block Number</span>
          <strong>{formatValue(blockNumber)}</strong>
        </div>
        <div className="row">
          <span>Hash</span>
          <strong className="mono">{formatValue(block?.hash)}</strong>
        </div>
        <div className="row">
          <span>Parent Hash</span>
          <strong className="mono">{formatValue(block?.parentHash)}</strong>
        </div>
        <div className="row">
          <span>Timestamp</span>
          <strong>{formatDate(block?.timestamp)}</strong>
        </div>
        <div className="row">
          <span>Miner</span>
          <strong className="mono">{formatValue(block?.miner)}</strong>
        </div>
        <div className="row">
          <span>Transactions</span>
          <strong>{formatValue(block?.transactions?.length)}</strong>
        </div>
        <div className="row">
          <span>Gas Used</span>
          <strong>{formatValue(block?.gasUsed)}</strong>
        </div>
        <div className="row">
          <span>Gas Limit</span>
          <strong>{formatValue(block?.gasLimit)}</strong>
        </div>
        <div className="row">
          <span>Base Fee Per Gas</span>
          <strong>{formatValue(block?.baseFeePerGas)}</strong>
        </div>
        <div className="row">
          <span>Nonce</span>
          <strong>{formatValue(block?.nonce)}</strong>
        </div>
      </div>

      <section className="address-section">
        <h2>Address Lookup</h2>
        <p className="subtitle">Enter an Ethereum address to view recent transactions</p>

        <form className="address-form" onSubmit={handleAddressLookup}>
          <input
            type="text"
            className="address-input mono"
            placeholder="0x..."
            value={addressInput}
            onChange={(event) => setAddressInput(event.target.value)}
            spellCheck={false}
            autoComplete="off"
            aria-label="Ethereum address"
          />
          <button type="submit" className="address-button" disabled={isLoadingTransfers}>
            {isLoadingTransfers ? 'Loading…' : 'Look up'}
          </button>
        </form>

        {addressError && <p className="address-error">{addressError}</p>}

        {lookedUpAddress && !addressError && (
          <div className="card transfers-card">
            <div className="row">
              <span>Address</span>
              <strong className="mono">{lookedUpAddress}</strong>
            </div>
            <div className="row">
              <span>Transactions found</span>
              <strong>{transfers.length}</strong>
            </div>

            {transfers.length === 0 ? (
              <p className="empty-state">No transactions found for this address.</p>
            ) : (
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
                      <strong className="mono" title={transfer.hash}>
                        {shortenHash(transfer.hash)}
                      </strong>
                    </div>
                    <div className="row">
                      <span>From</span>
                      <strong className="mono" title={transfer.from}>
                        {shortenHash(transfer.from)}
                      </strong>
                    </div>
                    <div className="row">
                      <span>To</span>
                      <strong className="mono" title={transfer.to}>
                        {shortenHash(transfer.to)}
                      </strong>
                    </div>
                    <div className="row">
                      <span>Value</span>
                      <strong>{formatTransferValue(transfer)}</strong>
                    </div>
                    <div className="row">
                      <span>Block</span>
                      <strong>{parseInt(transfer.blockNum, 16)}</strong>
                    </div>
                    <div className="row">
                      <span>Time</span>
                      <strong>
                        {transfer.metadata?.blockTimestamp
                          ? new Date(transfer.metadata.blockTimestamp).toLocaleString()
                          : 'N/A'}
                      </strong>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
