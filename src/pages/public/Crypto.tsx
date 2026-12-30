import React from 'react';
import CryptoSection from '../../components/projects/CryptoSection';

// somniel.com/crypto/ (and crypto.somniel.com via the Caddy proxy): the
// same CryptoSection shown on Projects, as its own page. The token cards
// come from CMS content with the publicFallback defaults, exactly as on
// /projects/; no separate content source is introduced here.
const Crypto: React.FC = () => (
  <div className="relative overflow-hidden">
    <CryptoSection />
  </div>
);

export default Crypto;
