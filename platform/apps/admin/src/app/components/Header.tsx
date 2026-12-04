'use client';

import { useEffect, useState } from 'react';
import { Button, IconButton } from '@fade/ui';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  onMobileMenuToggle?: () => void;
  showBurger?: boolean;
}

export default function Header({ onMobileMenuToggle, showBurger = true }: HeaderProps) {
  const router = useRouter();
  const [adminName, setAdminName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const res = await fetch('/admin/auth/me', { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch admin');
        const data = (await res.json()) as { username?: string | null; name?: string | null; phone?: string };
        setAdminName(data.username || data.name || data.phone || 'Адмін');
      } catch {
        setAdminName('');
      }
    };
    fetchAdmin();
  }, []);

  const handleLogout = async () => {
    try {
      setError('');
      const res = await fetch('/admin/auth/logout', { method: 'POST', credentials: 'include' });
      if (!res.ok) throw new Error('Logout failed');
      router.push('/login');
    } catch {
      setError('Не вдалося вийти — спробуйте ще раз');
    }
  };

  return (
    <header className="flex items-center justify-between border-b border-line/80 bg-surface-base/95 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-3">
        {showBurger ? (
          <IconButton name="menu" label="Відкрити меню навігації" className="lg:hidden" onClick={onMobileMenuToggle} />
        ) : null}
        <div>
          <p className="text-caption font-semibold uppercase tracking-[0.16em] text-fg-muted">Fade Admin</p>
          <p className="text-body text-fg-secondary">Панель керування мережею</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {error ? <span role="alert" className="text-caption text-semantic-danger">{error}</span> : null}
        <span className="hidden text-body text-fg-secondary sm:inline">{adminName}</span>
        <Button variant="secondary" size="sm" onClick={handleLogout}>Вийти</Button>
      </div>
    </header>
  );
}
