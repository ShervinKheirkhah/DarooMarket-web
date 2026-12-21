import { useEffect, useState } from 'react';
import { StoreProvider } from './store';
import { Shop } from './shop/Shop';
import { Admin } from './admin/Admin';

const isAdminHash = () => window.location.hash.startsWith('#admin');

export default function App() {
  const [admin, setAdmin] = useState(isAdminHash);

  useEffect(() => {
    const h = () => {
      setAdmin(isAdminHash());
      if (!window.location.hash || window.location.hash === '#') window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);

  return <StoreProvider>{admin ? <Admin /> : <Shop />}</StoreProvider>;
}
