import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import styles from './PickupQr.module.css';

export default function PickupQr({ code, label }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(code, { margin: 1, width: 360, color: { dark: '#2b1d14', light: '#ffffff' } })
      .then((url) => active && setSrc(url))
      .catch(() => active && setSrc(null));
    return () => {
      active = false;
    };
  }, [code]);

  return (
    <div className={styles.box}>
      {src && <img src={src} alt={label} width="180" height="180" />}
    </div>
  );
}
