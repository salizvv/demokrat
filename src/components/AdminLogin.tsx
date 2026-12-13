import { FormEvent, useEffect, useState } from 'react';
import { CLINIC_INFO } from '../data/clinicData';
import { SmartImage } from './SmartImage';

interface AdminLoginProps {
  onAuthenticated: (token: string, login: string) => void;
  onBackToSite: () => void;
}

interface AuthStatus {
  configured: boolean;
  viaEnv: boolean;
}

export function AdminLogin({ onAuthenticated, onBackToSite }: AdminLoginProps) {
  const [status, setStatus] = useState<AuthStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth/status')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Status error'))))
      .then((data: AuthStatus) => {
        if (!active) return;
        setStatus(data);
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg('Не удалось связаться с сервером авторизации.');
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const isSetupMode = status !== null && !status.configured;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedLogin = login.trim();
    if (trimmedLogin.length < 3) {
      setErrorMsg('Введите логин (минимум 3 символа).');
      return;
    }
    if (password.length < 4) {
      setErrorMsg('Введите пароль (минимум 4 символа).');
      return;
    }
    if (isSetupMode && password !== confirmPassword) {
      setErrorMsg('Пароли не совпадают.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isSetupMode ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: trimmedLogin, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(typeof data.error === 'string' ? data.error : 'Ошибка входа. Проверьте данные.');
        return;
      }

      if (typeof data.token === 'string' && typeof data.login === 'string') {
        setPassword('');
        setConfirmPassword('');
        onAuthenticated(data.token, data.login);
      } else {
        setErrorMsg('Некорректный ответ сервера.');
      }
    } catch {
      setErrorMsg('Сетевая ошибка. Попробуйте ещё раз.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col">
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant/60">
        <div className="max-w-[1280px] mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center gap-gutter-sm cursor-pointer"
          >
            <SmartImage
              src={CLINIC_INFO.logoUrl}
              alt="Логотип Demokrat"
              className="w-9 h-9 rounded-md object-cover shrink-0"
              fallbackIcon="dentistry"
            />
            <span className="font-headline text-title-lg text-light-on-surface tracking-tight whitespace-nowrap">
              Demokrat
            </span>
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-body text-label-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>На сайт клиники</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-gutter-md">
        <div className="w-full max-w-md bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-body text-label-sm uppercase text-light-secondary">
              Служебный вход
            </span>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              {isSetupMode ? 'Настройка доступа администратора' : 'Вход в панель администратора'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {isSetupMode
                ? 'Задайте логин и пароль администратора для защиты входящих заявок клиники.'
                : 'Введите учётные данные сотрудника для работы с заявками пациентов.'}
            </p>
          </div>

          {loadingStatus ? (
            <div className="py-gutter-lg text-center font-body text-body-md text-light-on-surface-variant">
              Проверка параметров доступа...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
              <div className="flex flex-col gap-1">
                <label htmlFor="admin-login" className="font-body text-label-lg text-light-on-surface">
                  Логин
                </label>
                <input
                  id="admin-login"
                  type="text"
                  autoComplete="username"
                  required
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="Введите логин"
                  className="rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface px-3 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="admin-password" className="font-body text-label-lg text-light-on-surface">
                  Пароль
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Введите пароль"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface pl-3 pr-11 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-sm text-light-on-surface-variant hover:text-light-on-surface flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {isSetupMode && (
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="admin-password-confirm"
                    className="font-body text-label-lg text-light-on-surface"
                  >
                    Повторите пароль
                  </label>
                  <input
                    id="admin-password-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Повторите пароль"
                    className="rounded-md border border-light-outline-variant bg-light-surface text-light-on-surface px-3 py-2.5 font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              )}

              {errorMsg && (
                <p className="font-body text-body-md text-light-error" role="alert">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-body text-label-lg transition-colors duration-state-change cursor-pointer"
              >
                {submitting
                  ? 'Проверка...'
                  : isSetupMode
                    ? 'Сохранить и войти'
                    : 'Войти в панель'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
