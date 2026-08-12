import { Utils } from 'alchemy-sdk';

export function formatDate(unixTimestamp) {
  if (!unixTimestamp) {
    return 'N/A';
  }

  return new Date(unixTimestamp * 1000).toLocaleString();
}

export function formatValue(value) {
  if (value === null || value === undefined) {
    return 'N/A';
  }

  if (typeof value === 'object' && typeof value.toString === 'function') {
    return value.toString();
  }

  return String(value);
}

export function formatEther(value) {
  if (value === null || value === undefined) {
    return 'N/A';
  }

  try {
    return `${Utils.formatEther(value)} ETH`;
  } catch (e) {
    return formatValue(value);
  }
}

export function formatGwei(value) {
  if (value === null || value === undefined) {
    return 'N/A';
  }

  try {
    return `${Utils.formatUnits(value, 'gwei')} Gwei`;
  } catch (e) {
    return formatValue(value);
  }
}

export function formatTransferValue(transfer) {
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

export function shortenHash(hash) {
  if (!hash || hash.length < 12) {
    return formatValue(hash);
  }

  return `${hash.slice(0, 8)}…${hash.slice(-6)}`;
}

export function isValidAddress(address) {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

export function isValidTxHash(hash) {
  return /^0x[a-fA-F0-9]{64}$/.test(hash);
}
