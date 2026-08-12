import { Link } from 'react-router-dom';

import { shortenHash } from '../utils';

const COLUMN_WIDTH = 220;
const NODE_HEIGHT = 64;
const NODE_GAP = 18;
const PADDING_X = 40;
const PADDING_Y = 36;

function layoutGraph(nodes) {
  const columns = new Map();

  nodes.forEach((node) => {
    if (!columns.has(node.hop)) {
      columns.set(node.hop, []);
    }
    columns.get(node.hop).push(node);
  });

  const positions = new Map();
  let maxColumnSize = 1;

  columns.forEach((columnNodes, hop) => {
    maxColumnSize = Math.max(maxColumnSize, columnNodes.length);
    columnNodes.forEach((node, index) => {
      positions.set(node.address, {
        x: PADDING_X + hop * COLUMN_WIDTH,
        y: PADDING_Y + index * (NODE_HEIGHT + NODE_GAP),
        hop: node.hop,
      });
    });
  });

  const width = PADDING_X * 2 + Math.max(0, (columns.size - 1)) * COLUMN_WIDTH + 160;
  const height = PADDING_Y * 2 + maxColumnSize * (NODE_HEIGHT + NODE_GAP);

  return { positions, width, height, columns };
}

function nodeFill(node) {
  if (node.isSeed) {
    return '#2b6cb0';
  }

  const tag = node.label?.tags?.[0];
  switch (tag) {
    case 'exchange':
    case 'cex':
      return '#805ad5';
    case 'dex':
    case 'defi':
      return '#3182ce';
    case 'mixer':
    case 'privacy':
      return '#c53030';
    case 'bridge':
      return '#dd6b20';
    case 'person':
    case 'public':
      return '#38a169';
    case 'token':
    case 'stablecoin':
      return '#718096';
    default:
      return '#4a5568';
  }
}

function HopGraph({ graph, onSelectNode }) {
  if (!graph || graph.nodes.length === 0) {
    return <p className="empty-state">No graph data yet.</p>;
  }

  const { positions, width, height, columns } = layoutGraph(graph.nodes);

  return (
    <div className="hop-graph-wrap">
      <svg
        className="hop-graph"
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={Math.min(height, 520)}
        role="img"
        aria-label="Transaction hop graph"
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="8"
            markerHeight="8"
            refX="6"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L6,3 L0,6 Z" fill="#a0aec0" />
          </marker>
        </defs>

        {Array.from(columns.keys()).map((hop) => (
          <text
            key={`hop-label-${hop}`}
            x={PADDING_X + hop * COLUMN_WIDTH + 70}
            y={18}
            textAnchor="middle"
            className="hop-column-label"
          >
            {hop === 0 ? 'Seed' : `Hop ${hop}`}
          </text>
        ))}

        {graph.edges.map((edge) => {
          const fromPos = positions.get(edge.from);
          const toPos = positions.get(edge.to);
          if (!fromPos || !toPos) {
            return null;
          }

          const x1 = fromPos.x + 150;
          const y1 = fromPos.y + NODE_HEIGHT / 2;
          const x2 = toPos.x;
          const y2 = toPos.y + NODE_HEIGHT / 2;

          return (
            <g key={edge.id}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="hop-edge"
                markerEnd="url(#arrowhead)"
              />
            </g>
          );
        })}

        {graph.nodes.map((node) => {
          const pos = positions.get(node.address);
          if (!pos) {
            return null;
          }

          const title = node.label?.name || shortenHash(node.address);

          return (
            <g
              key={node.address}
              className="hop-node"
              transform={`translate(${pos.x}, ${pos.y})`}
              onClick={() => onSelectNode?.(node)}
              style={{ cursor: 'pointer' }}
            >
              <title>{`${title}\n${node.address}`}</title>
              <rect
                width="150"
                height={NODE_HEIGHT}
                rx="10"
                fill={nodeFill(node)}
              />
              <text x="75" y="28" textAnchor="middle" className="hop-node-title">
                {title.length > 18 ? `${title.slice(0, 17)}…` : title}
              </text>
              <text x="75" y="46" textAnchor="middle" className="hop-node-hash">
                {shortenHash(node.address)}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="hop-legend">
        <span><i className="swatch swatch-seed" /> Seed</span>
        <span><i className="swatch swatch-exchange" /> Exchange</span>
        <span><i className="swatch swatch-dex" /> DEX</span>
        <span><i className="swatch swatch-mixer" /> Mixer</span>
        <span><i className="swatch swatch-bridge" /> Bridge</span>
        <span><i className="swatch swatch-person" /> Person</span>
        <span><i className="swatch swatch-unknown" /> Unknown</span>
      </div>

      <p className="muted hop-hint">
        Click a node to open that address. Edges are recent transfers discovered during the BFS walk.
        Labels are curated public attributions, not definitive identity.
      </p>

      <div className="hop-edge-list card">
        <div className="list-item-header">
          <strong>Traced transfers</strong>
          <span className="muted">{graph.edges.length} edges</span>
        </div>
        {graph.edges.slice(0, 40).map((edge) => (
          <div key={edge.id} className="row hop-edge-row">
            <span>
              <Link className="mono drill-link" to={`/address/${edge.from}`}>
                {shortenHash(edge.from)}
              </Link>
              {' → '}
              <Link className="mono drill-link" to={`/address/${edge.to}`}>
                {shortenHash(edge.to)}
              </Link>
            </span>
            <strong>
              <Link className="drill-link" to={`/tx/${edge.hash}`}>
                {edge.value ? `${edge.value} ${edge.asset}` : edge.asset}
              </Link>
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HopGraph;
