// Curated public labels for entity attribution demos.
// Keys must be lowercase. Tags are used for styling and filtering.
const LABELS = {
  // People / public figures
  '0xd8da6bf26964af9d7eed9e03e53415d37aa96045': {
    name: 'Vitalik Buterin',
    tags: ['person', 'public'],
  },
  '0x1db3439a222c519ab44bb1144fc28167b4fa6ee6': {
    name: 'Vitalik Buterin (2)',
    tags: ['person', 'public'],
  },

  // Exchanges (commonly cited hot wallets)
  '0x28c6c06298d514db089934071355e5743bf21d60': {
    name: 'Binance 14',
    tags: ['exchange', 'cex'],
  },
  '0x21a31ee1afc51d94c2efccaa2092ad1028285549': {
    name: 'Binance 15',
    tags: ['exchange', 'cex'],
  },
  '0xdfd5293d8e347dfe59e90efd55b2956a1343963d': {
    name: 'Binance 16',
    tags: ['exchange', 'cex'],
  },
  '0x56eddb7aa87536c134846501c40609b4b291e38e': {
    name: 'Binance 17',
    tags: ['exchange', 'cex'],
  },
  '0x9696f59e4d72e237be84ffd425dcad154bf96976': {
    name: 'Binance 18',
    tags: ['exchange', 'cex'],
  },
  '0x71660c348dd8fcaca35ad20243f75040bf224154': {
    name: 'Coinbase 1',
    tags: ['exchange', 'cex'],
  },
  '0x50382897608bbe2b7ad69e5457369bcc09592179': {
    name: 'Coinbase 2',
    tags: ['exchange', 'cex'],
  },
  '0xddfabcdc4d8ffc6d5beaf154f18b778f892a0740': {
    name: 'Coinbase 3',
    tags: ['exchange', 'cex'],
  },
  '0x3cd751e6b0078be393132286c442345e5dc49699': {
    name: 'Coinbase 4',
    tags: ['exchange', 'cex'],
  },
  '0x2910543af39aba0cd09dbb2d50200b3e800a63d2': {
    name: 'Kraken 4',
    tags: ['exchange', 'cex'],
  },
  '0x0a869d79a7052cffbd1930fb32f9badd7b70ce67': {
    name: 'Kraken 5',
    tags: ['exchange', 'cex'],
  },
  '0xe853c56864a2ebe4576a807d26fdc4a0ada51919': {
    name: 'Kraken 6',
    tags: ['exchange', 'cex'],
  },
  '0x267be1c1d684f78cb4f6a176c4911b741e4ffdc0': {
    name: 'Kraken 7',
    tags: ['exchange', 'cex'],
  },

  // DeFi / DEX
  '0x7a250d5630b4cf539739df2c5dacb4c659f2488d': {
    name: 'Uniswap V2 Router',
    tags: ['dex', 'defi'],
  },
  '0xe592427a0aece92de3edee1f18e0157c05861564': {
    name: 'Uniswap V3 Router',
    tags: ['dex', 'defi'],
  },
  '0x68b3465833fb72a70ecdf485e0e4c7bd8665fc45': {
    name: 'Uniswap SwapRouter02',
    tags: ['dex', 'defi'],
  },
  '0x3fc91a3afd70395cd496c647d5a6cc9d4b2b7fad': {
    name: 'Uniswap Universal Router',
    tags: ['dex', 'defi'],
  },
  '0x1111111254eeb25477b68fb85ed929f73a960582': {
    name: '1inch v5 Router',
    tags: ['dex', 'defi'],
  },
  '0xdef1c0ded9bec7f1a1670819833240f027b25eff': {
    name: '0x Exchange Proxy',
    tags: ['dex', 'defi'],
  },

  // Stablecoins / tokens
  '0xdac17f958d2ee523a2206206994597c13d831ec7': {
    name: 'Tether USD (USDT)',
    tags: ['token', 'stablecoin'],
  },
  '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': {
    name: 'USD Coin (USDC)',
    tags: ['token', 'stablecoin'],
  },
  '0x6b175474e89094c44da98b954eedeac495271d0f': {
    name: 'Dai Stablecoin',
    tags: ['token', 'stablecoin'],
  },
  '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2': {
    name: 'Wrapped Ether (WETH)',
    tags: ['token'],
  },

  // Bridges
  '0x99c9fc46f92e8a1c0dec1b1747d010903e884be1': {
    name: 'Optimism Gateway',
    tags: ['bridge'],
  },
  '0x4dbd4fc535c2b97a5d2fd83d2f8b780459fce0f0': {
    name: 'Arbitrum Delayed Inbox',
    tags: ['bridge'],
  },

  // Mixers / privacy (risk signal, not identity proof)
  '0xd90e2f925da726b50c4ed8d0fb90ad053324f31b': {
    name: 'Tornado Cash Router',
    tags: ['mixer', 'privacy'],
  },
  '0x722122df12d4e14e13ac3b6895a86e84145b6967': {
    name: 'Tornado Cash Proxy',
    tags: ['mixer', 'privacy'],
  },
  '0x12d66f87a04a9e220743712ce6d9bb1b5616b8fc': {
    name: 'Tornado Cash 0.1 ETH',
    tags: ['mixer', 'privacy'],
  },
  '0x47ce0c6ed5b0ce3d3a51fdb1c52dc66a7c3c2936': {
    name: 'Tornado Cash 1 ETH',
    tags: ['mixer', 'privacy'],
  },
  '0x910cbd523d972eb0a6f4cae4618ad62622b39dbf': {
    name: 'Tornado Cash 10 ETH',
    tags: ['mixer', 'privacy'],
  },
  '0xa160cdab225685da1d56aa342ad8841c3b53f291': {
    name: 'Tornado Cash 100 ETH',
    tags: ['mixer', 'privacy'],
  },
};

export default LABELS;
