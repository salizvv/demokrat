/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AdminLogin } from './components/AdminLogin';
import { AdminPanel } from './components/AdminPanel';
import { ClinicLanding } from './components/ClinicLanding';
import { NewLeadPayload } from './components/NewLeadModal';
import { formatSlotLabel, PatientLead } from './shared/leads';

type AppView = 'site' | 'admin';

function getViewFromLocation(): AppView {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/admin' || window.location.hash === '#admin') {
    return 'admin';
  }
  return 'site';
}

export default function App() {
  const [view, setView] = useState<AppView>(getViewFromLocation);
  // Bearer token is stored strictly in React memory (never localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminLogin, setAdminLogin] = useState<string>('');
  const [leads, setLeads] = useState<PatientLead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [adminError, setAdminError] = useState('');

  const navigateTo = useCallback((nextView: AppView) => {
    if (nextView === 'admin') {
      if (window.location.pathname !== '/admin') {
        window.history.pushState(null, '', '/admin');
      }
    } else {
      if (window.location.pathname === '/admin' || window.location.hash === '#admin') {
        window.history.pushState(null, '', '/');
      }
    }
    setView(nextView);
  }, []);

  // Sync SPA view with browser navigation and discreet Ctrl+Shift+A shortcut
  useEffect(() => {
    const syncView = () => setView(getViewFromLocation());
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        navigateTo(view === 'admin' ? 'site' : 'admin');
      }
    };
    window.addEventListener('popstate', syncView);
    window.addEventListener('hashchange', syncView);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('popstate', syncView);
      window.removeEventListener('hashchange', syncView);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [navigateTo, view]);

  useEffect(() => {
    document.title =
      view === 'admin'
        ? 'Demokrat Admin — Управление заявками'
        : 'Demokrat — Современная стоматология с понятными ценами';
    window.scrollTo({ top: 0 });
  }, [view]);

  // Fetch protected leads whenever authenticated in admin view
  useEffect(() => {
    if (view !== 'admin' || !authToken) return;
    let active = true;
    setLoadingLeads(true);
    setAdminError('');

    fetch('/api/admin/leads', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          if (active) {
            setAuthToken(null);
            setAdminLogin('');
            setLeads([]);
          }
          return null;
        }
        if (!res.ok) {
          throw new Error('Не удалось загрузить список заявок.');
        }
        return res.json();
      })
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.leads)) {
          setLeads(data.leads);
        }
      })
      .catch((err) => {
        if (!active) return;
        setAdminError(err instanceof Error ? err.message : 'Ошибка загрузки заявок.');
      })
      .finally(() => {
        if (active) setLoadingLeads(false);
      });

    return () => {
      active = false;
    };
  }, [view, authToken]);

  const handleCreateLeadFromBooking = async (payload: {
    name: string;
    phone: string;
    service: string;
  }) => {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(typeof data.error === 'string' ? data.error : 'Не удалось отправить заявку.');
    }
  };

  const handleAddLeadFromAdmin = async (payload: NewLeadPayload): Promise<number | null> => {
    if (!authToken) return null;
    setAdminError('');
    const res = await fetch('/api/admin/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) {
      setAuthToken(null);
      setAdminLogin('');
      setLeads([]);
      return null;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.lead) {
      setAdminError(typeof data.error === 'string' ? data.error : 'Не удалось создать заявку.');
      return null;
    }
    const created = data.lead as PatientLead;
    setLeads((prev) => [created, ...prev]);
    return created.id;
  };

  const handleUpdateLead = async (id: number, patch: Partial<PatientLead>) => {
    if (!authToken) return;
    setAdminError('');
    // Optimistic UI update including recalculated slot label when date/time changes
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== id) return lead;
        const nextDate =
          patch.appointmentDate !== undefined ? patch.appointmentDate : lead.appointmentDate;
        const nextTime =
          patch.appointmentTime !== undefined ? patch.appointmentTime : lead.appointmentTime;
        const nextSlot =
          patch.appointmentDate !== undefined || patch.appointmentTime !== undefined
            ? formatSlotLabel(nextDate, nextTime)
            : patch.slot !== undefined
              ? patch.slot
              : lead.slot;
        return {
          ...lead,
          ...patch,
          appointmentDate: nextDate,
          appointmentTime: nextTime,
          slot: nextSlot,
        };
      })
    );

    const res = await fetch(`/api/admin/leads/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(patch),
    });

    if (res.status === 401) {
      setAuthToken(null);
      setAdminLogin('');
      setLeads([]);
      return;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAdminError(typeof data.error === 'string' ? data.error : 'Не удалось сохранить изменения.');
      return;
    }
    if (data.lead) {
      const updated = data.lead as PatientLead;
      setLeads((prev) => prev.map((lead) => (lead.id === id ? updated : lead)));
    }
  };

  const handleLogout = async () => {
    const tokenToRevoke = authToken;
    setAuthToken(null);
    setAdminLogin('');
    setLeads([]);
    setAdminError('');
    if (tokenToRevoke) {
      try {
        await fetch('/api/admin/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenToRevoke}` },
        });
      } catch {
        // Ignore network errors on logout; token is already cleared from memory
      }
    }
  };

  if (view === 'admin') {
    if (!authToken) {
      return (
        <AdminLogin
          onAuthenticated={(token, login) => {
            setAuthToken(token);
            setAdminLogin(login);
          }}
          onBackToSite={() => navigateTo('site')}
        />
      );
    }

    return (
      <AdminPanel
        leads={leads}
        adminLogin={adminLogin}
        loading={loadingLeads}
        errorMessage={adminError}
        onUpdateLead={handleUpdateLead}
        onAddLead={handleAddLeadFromAdmin}
        onLogout={handleLogout}
        onBackToSite={() => navigateTo('site')}
      />
    );
  }

  return (
    <ClinicLanding
      onOpenAdmin={() => navigateTo('admin')}
      onCreateLead={handleCreateLeadFromBooking}
    />
  );
}
