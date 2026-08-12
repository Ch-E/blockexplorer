import LABELS from './data/labels';

export function normalizeAddress(address) {
  if (!address || typeof address !== 'string') {
    return '';
  }

  return address.toLowerCase();
}

export function getAddressLabel(address) {
  const key = normalizeAddress(address);
  if (!key) {
    return null;
  }

  return LABELS[key] || null;
}

export function getAddressDisplayName(address) {
  const label = getAddressLabel(address);
  return label?.name || null;
}

export function getPrimaryTag(address) {
  const label = getAddressLabel(address);
  return label?.tags?.[0] || null;
}

export function listKnownLabels() {
  return Object.entries(LABELS).map(([address, meta]) => ({
    address,
    ...meta,
  }));
}
