import { Link } from 'react-router-dom';

import { getAddressLabel } from '../labels';
import { shortenHash } from '../utils';

function AddressLabel({
  address,
  link = true,
  showHash = true,
  className = '',
}) {
  if (!address) {
    return <span>N/A</span>;
  }

  const label = getAddressLabel(address);
  const primaryTag = label?.tags?.[0];
  const hashText = shortenHash(address);

  const content = (
    <span className={`address-label ${className}`.trim()}>
      {label && (
        <span className={`entity-pill tag-${primaryTag || 'unknown'}`} title={label.tags?.join(', ')}>
          {label.name}
        </span>
      )}
      {(showHash || !label) && (
        <span className="mono address-label-hash" title={address}>
          {hashText}
        </span>
      )}
    </span>
  );

  if (!link) {
    return content;
  }

  return (
    <Link className="drill-link address-label-link" to={`/address/${address}`}>
      {content}
    </Link>
  );
}

export default AddressLabel;
