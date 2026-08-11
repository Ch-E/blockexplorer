import { Alchemy, Network } from 'alchemy-sdk';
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

function App() {
  const [blockNumber, setBlockNumber] = useState();
  const [block, setBlock] = useState();
  const [error, setError] = useState('');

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
    </div>
  );
}

export default App;
