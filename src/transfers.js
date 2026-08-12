import alchemy from './alchemy';

export const TRANSFER_CATEGORIES = ['external', 'erc20', 'erc721', 'erc1155'];

export async function fetchAddressTransfers(address, { maxCount = 50 } = {}) {
  const sharedParams = {
    fromBlock: '0x0',
    category: TRANSFER_CATEGORIES,
    withMetadata: true,
    excludeZeroValue: false,
    maxCount,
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
