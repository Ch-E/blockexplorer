import { getAddressLabel, normalizeAddress } from '../labels';
import { fetchAddressTransfers } from '../transfers';

function transferValue(transfer) {
  if (transfer.value !== null && transfer.value !== undefined) {
    return Number(transfer.value);
  }

  return 0;
}

function makeEdgeKey(from, to, hash, uniqueId) {
  return `${from}-${to}-${hash}-${uniqueId || ''}`;
}

/**
 * Breadth-first multi-hop tracer around a seed address.
 * Returns nodes (by hop depth) and directed transfer edges for graphing.
 */
export async function buildHopGraph(seedAddress, {
  maxHops = 2,
  transfersPerAddress = 12,
  maxNodes = 36,
} = {}) {
  const seed = normalizeAddress(seedAddress);
  const nodes = new Map();
  const edges = new Map();
  const queue = [{ address: seed, hop: 0 }];

  nodes.set(seed, {
    address: seed,
    hop: 0,
    isSeed: true,
    label: getAddressLabel(seed),
  });

  while (queue.length > 0 && nodes.size < maxNodes) {
    const { address, hop } = queue.shift();

    if (hop >= maxHops) {
      continue;
    }

    let transfers = [];
    try {
      transfers = await fetchAddressTransfers(address, {
        maxCount: transfersPerAddress,
      });
    } catch (e) {
      continue;
    }

    for (const transfer of transfers) {
      const from = normalizeAddress(transfer.from);
      const to = normalizeAddress(transfer.to);

      if (!from || !to) {
        continue;
      }

      let nextAddress = null;
      if (from === address) {
        nextAddress = to;
      } else if (to === address) {
        nextAddress = from;
      } else {
        continue;
      }

      const edgeKey = makeEdgeKey(from, to, transfer.hash, transfer.uniqueId);
      if (!edges.has(edgeKey)) {
        edges.set(edgeKey, {
          id: edgeKey,
          from,
          to,
          hash: transfer.hash,
          category: transfer.category,
          asset: transfer.asset || 'ETH',
          value: transferValue(transfer),
          blockNum: transfer.blockNum,
          timestamp: transfer.metadata?.blockTimestamp || null,
          hopFrom: hop,
          hopTo: hop + 1,
        });
      }

      if (!nodes.has(nextAddress) && nodes.size < maxNodes) {
        nodes.set(nextAddress, {
          address: nextAddress,
          hop: hop + 1,
          isSeed: false,
          label: getAddressLabel(nextAddress),
        });
        queue.push({ address: nextAddress, hop: hop + 1 });
      } else if (nodes.has(nextAddress)) {
        const existing = nodes.get(nextAddress);
        if (hop + 1 < existing.hop) {
          existing.hop = hop + 1;
        }
      }
    }
  }

  const nodeList = Array.from(nodes.values()).sort(
    (a, b) => a.hop - b.hop || a.address.localeCompare(b.address)
  );
  const edgeList = Array.from(edges.values()).filter(
    (edge) => nodes.has(edge.from) && nodes.has(edge.to)
  );

  const labeledHits = nodeList.filter((node) => node.label);
  const exchangeHits = labeledHits.filter(
    (node) => node.label.tags?.includes('exchange') || node.label.tags?.includes('cex')
  );
  const mixerHits = labeledHits.filter((node) => node.label.tags?.includes('mixer'));

  return {
    seed,
    maxHops,
    nodes: nodeList,
    edges: edgeList,
    summary: {
      nodeCount: nodeList.length,
      edgeCount: edgeList.length,
      labeledCount: labeledHits.length,
      exchangeCount: exchangeHits.length,
      mixerCount: mixerHits.length,
      labeledHits,
      exchangeHits,
      mixerHits,
    },
  };
}
