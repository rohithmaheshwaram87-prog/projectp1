import React, { useState, useEffect } from 'react';
import { cmsStore, type CMSUser } from '../../lib/cmsStore';
import { BossLogin } from './BossLogin';
import { BossDashboard } from './BossDashboard';

export const BossPortal: React.FC = () => {
  const [user, setUser] = useState<CMSUser | null>(cmsStore.getUser());

  useEffect(() => {
    const unsubscribe = cmsStore.subscribe(() => {
      setUser(cmsStore.getUser());
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const handleLogout = () => {
    cmsStore.setUser(null);
    setUser(null);
  };

  if (!user) {
    return <BossLogin onLoginSuccess={(u) => setUser(u)} />;
  }

  return <BossDashboard user={user} onLogout={handleLogout} />;
};
