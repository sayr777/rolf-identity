import { FormEvent, useEffect, useRef, useState } from "react";

import Auth from "./auth";
import Notifications from "./Notifications";
import AccessRequests from "./AccessRequests";

type MethodId = "password" | "qr" | "otp" | "face" | "fingerprint" | "nfc";

type IconName =
  | MethodId
  | "arrow"
  | "check"
  | "chevron"
  | "close"
  | "eye"
  | "help"
  | "lock"
  | "logout"
  | "shield";

type ApiProfile = {
  subject: string;
  username?: string;
  name?: string;
  email?: string;
  emailVerified?: boolean;
  roles: string[];
  groups: string[];
  permissions: { permission: string; allowed: boolean }[];
  expiresAt?: number;
};

const methods: { id: MethodId; label: string; mobileLabel: string; description: string }[] = [
  { id: "password", label: "Логин и пароль", mobileLabel: "Пароль", description: "Классический вход" },
  { id: "qr", label: "QR-код", mobileLabel: "QR-код", description: "USB / Bluetooth сканер" },
  { id: "otp", label: "Мобильный 2FA", mobileLabel: "2FA", description: "Одноразовый код" },
  { id: "face", label: "Face ID", mobileLabel: "Face ID", description: "Web и Mobile" },
  { id: "fingerprint", label: "Отпечаток", mobileLabel: "Отпечаток", description: "Мобильное устройство" },
  { id: "nfc", label: "NFC-ключ", mobileLabel: "NFC", description: "Аппаратный ключ" },
];

const iconPaths: Record<IconName, React.ReactNode> = {
  password: (
    <>
      <rect x="4" y="10" width="16" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" />
    </>
  ),
  qr: (
    <>
      <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" />
      <path d="M15 14h2v2h-2zM18 18h2v2h-2zM14 18h2v2h-2zM18 14h2v2" />
    </>
  ),
  otp: (
    <>
      <rect x="6" y="2.5" width="12" height="19" rx="3" />
      <path d="M9.5 6h5M11 18h2" />
      <circle cx="9" cy="12" r=".8" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r=".8" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r=".8" fill="currentColor" stroke="none" />
    </>
  ),
  face: (
    <>
      <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
      <path d="M9 10v1M15 10v1M9 15c1.8 1.4 4.2 1.4 6 0" />
    </>
  ),
  fingerprint: (
    <>
      <path d="M8.5 5.2A7.5 7.5 0 0 1 19 12c0 3-.7 5.7-2 8M5.3 8A7.5 7.5 0 0 0 5 15" />
      <path d="M8 18c.8-1.7 1-3.6.8-5.5A3.2 3.2 0 0 1 12 9a3 3 0 0 1 3.2 3c.2 3-.5 6-1.8 8.5M11 21c1.1-2.8 1.5-5.6 1.1-8.5" />
    </>
  ),
  nfc: (
    <>
      <path d="M6 8.5a5 5 0 0 1 0 7M9 5a10 10 0 0 1 0 14M13 2.5a14 14 0 0 1 0 19" />
      <path d="M4.5 12h.01" />
    </>
  ),
  arrow: <path d="M5 12h14M14 7l5 5-5 5" />,
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  eye: (
    <>
      <path d="M2.5 12s3.5-5 9.5-5 9.5 5 9.5 5-3.5 5-9.5 5-9.5-5-9.5-5Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.7 9a2.4 2.4 0 1 1 3.6 2.1c-.8.5-1.3.9-1.3 1.9M12 16.5h.01" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  logout: <path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M14 8l4 4-4 4M9 12h9" />,
  shield: (
    <>
      <path d="M12 3 5 6v5c0 4.7 2.8 8.1 7 10 4.2-1.9 7-5.3 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="brand-mark">
        <span />
        <span />
        <span />
      </div>
      <div>
        <p className="text-[15px] font-semibold tracking-[0.12em] text-white">РОЛЬФ</p>
        <p className="text-[8px] font-medium tracking-[0.18em] text-slate-500">ИДЕНТИТИ</p>
      </div>
    </div>
  );
}

function QrCode() {
  return (
    <div className="qr-grid" aria-label="Демонстрационный QR-код">
      {Array.from({ length: 121 }).map((_, index) => {
        const x = index % 11;
        const y = Math.floor(index / 11);
        const finder =
          ((x < 3 || x > 7) && y < 3) || (x < 3 && y > 7);
        const random = ((x * 7 + y * 5 + x * y) % 4 === 0 || (x + y) % 7 === 0);
        return <span key={index} className={finder || random ? "on" : ""} />;
      })}
    </div>
  );
}

export default function App() {
  const portalPath = `${import.meta.env.BASE_URL}portal`;
  const [activeMethod, setActiveMethod] = useState<MethodId>("password");
  const [showPassword, setShowPassword] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [twoFactorStep, setTwoFactorStep] = useState<"phone" | "code">("phone");
  const [phoneNumber, setPhoneNumber] = useState(() => {
    return window.localStorage.getItem("rolf-identity-phone") || "+7 999 123-45-67";
  });
  const [phoneError, setPhoneError] = useState("");
  const [authState, setAuthState] = useState<"loading" | "anonymous" | "authenticated" | "error">("loading");
  const [apiProfile, setApiProfile] = useState<ApiProfile | null>(null);
  const tokenDialog = useRef<HTMLDialogElement>(null);
  const [visibleToken, setVisibleToken] = useState("");
  const [statusText, setStatusText] = useState("");
  const [scannerCode, setScannerCode] = useState("");
  const [biometricConsent, setBiometricConsent] = useState(true);
  const [nfcMode, setNfcMode] = useState<"web" | "mobile">("web");
  const [showPasswordHelp, setShowPasswordHelp] = useState(false);
  const [infoModal, setInfoModal] = useState<"privacy" | "security" | null>(null);
  const [portalOpen, setPortalOpen] = useState(() => window.location.pathname === portalPath);

  const active = methods.find((method) => method.id === activeMethod)!;

  useEffect(() => {
    const info = new URLSearchParams(window.location.search).get("info");
    if (info === "privacy" || info === "security") {
      setInfoModal(info);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    if (!Auth.enabled) {
      setAuthState("anonymous");
      return () => {
        mounted = false;
      };
    }

    Auth.init()
      .then(async (authenticated) => {
        if (!mounted) return;
        if (!authenticated) {
          setAuthState("anonymous");
          return;
        }
        setAuthState("authenticated");
        try {
          const profile = await Auth.api<ApiProfile>("/api/me");
          if (mounted) setApiProfile(profile);
        } catch (error) {
          console.error(error);
          if (mounted) setStatusText("Сессия Keycloak активна, но backend API недоступен.");
        }
      })
      .catch((error) => {
        console.error(error);
        if (mounted) {
          setAuthState("error");
          setStatusText("Keycloak недоступен. Запустите сервисы через Docker Compose.");
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const handleNavigation = () => setPortalOpen(window.location.pathname === portalPath);
    window.addEventListener("popstate", handleNavigation);
    return () => window.removeEventListener("popstate", handleNavigation);
  }, [portalPath]);

  const authenticate = async (
    message = "Перенаправляем на защищённую страницу Keycloak…",
    loginHint?: string,
  ) => {
    setProcessing(true);
    setStatusText(message);

    if (!Auth.enabled) {
      window.setTimeout(() => {
        setProcessing(false);
        setStatusText("");
        setAuthState("authenticated");
      }, 700);
      return;
    }

    try {
      await Auth.login(loginHint);
    } catch (error) {
      console.error(error);
      setProcessing(false);
      setStatusText("Не удалось начать вход через Keycloak.");
    }
  };

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget as HTMLFormElement);
    void authenticate(undefined, String(form.get("username") || ""));
  };

  const requestPushCode = () => {
    const digits = phoneNumber.replace(/\D/g, "");
    if (!/^[78]\d{10}$/.test(digits)) {
      setPhoneError("Введите корректный номер телефона в формате +7 999 123-45-67");
      return;
    }

    setPhoneError("");
    window.localStorage.setItem("rolf-identity-phone", phoneNumber);
    setProcessing(true);
    setStatusText("Отправляем push-уведомление…");
    window.setTimeout(() => {
      setProcessing(false);
      setTwoFactorStep("code");
      setStatusText("Push-уведомление отправлено");
    }, 700);
  };

  const switchMethod = (id: MethodId) => {
    if (id === "otp" && activeMethod !== "otp") {
      setTwoFactorStep("phone");
      setOtp(["", "", "", "", "", ""]);
      setPhoneError("");
      setPhoneNumber(
        window.localStorage.getItem("rolf-identity-phone") || "+7 999 123-45-67",
      );
    }
    setActiveMethod(id);
    setStatusText("");
    setProcessing(false);
  };

  const renderMethod = () => {
    if (activeMethod === "password") {
      return (
        <form onSubmit={handleLogin} className="space-y-4">
          <label className="field-label">
            <span>Логин</span>
            <input
              name="username"
              required
               defaultValue="demo-user"
              placeholder="name@company.com"
              autoComplete="username"
            />
          </label>
          {!Auth.enabled && <label className="field-label">
             <span>Пароль</span>
            <div className="password-field">
              <input
                name="password"
                required
                type={showPassword ? "text" : "password"}
                placeholder="Введите пароль"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                aria-pressed={showPassword}
              >
                <Icon name="eye" size={18} />
              </button>
            </div>
          </label>}
          <p className="credential-note">
            В демо-режиме пароль не сохраняется. В рабочем контуре ввод выполняется на защищённой странице Keycloak.
          </p>
          <div className="flex items-center justify-between text-[13px]">
            <label className="flex cursor-pointer items-center gap-2 text-slate-500">
              <input type="checkbox" defaultChecked className="accent-red-600" />
              Запомнить меня
            </label>
            <button
              type="button"
              className="font-medium text-red-700 hover:text-red-900"
              onClick={() => setShowPasswordHelp(true)}
            >
              Забыли пароль?
            </button>
          </div>
          <PrimaryButton processing={processing} />
        </form>
      );
    }

    if (activeMethod === "qr") {
      return (
        <form
          className="text-center"
          onSubmit={(event) => {
            event.preventDefault();
            void authenticate("Передаём QR-сессию в Keycloak…");
          }}
        >
          <div className="scanner-scene">
            <div className="scanner-device">
              <div className="scanner-window"><Icon name="qr" size={27} /></div>
              <div className="scanner-handle" />
              <span className="scanner-beam" />
            </div>
            <div className="rounded-xl bg-white p-2 shadow-sm"><QrCode /></div>
          </div>
          <p className="text-sm font-semibold text-slate-800">Отсканируйте QR-код</p>
          <p className="mx-auto mt-1 max-w-72 text-[11px] leading-4 text-slate-500">
            Поднесите код к подключенному USB- или Bluetooth-сканеру
          </p>
          <input
            autoFocus
            value={scannerCode}
            onChange={(event) => setScannerCode(event.target.value)}
            className="scanner-input"
            placeholder="Ожидание данных от сканера…"
            aria-label="Данные QR-сканера"
          />
          <button type="submit" className="secondary-button" disabled={processing}>
            <Icon name="qr" size={18} />
            {scannerCode ? "Подтвердить сканирование" : "Эмулировать сканирование"}
          </button>
        </form>
      );
    }

    if (activeMethod === "otp") {
      return (
        <div className="text-center">
          <div className="method-visual">
            <div className="phone-icon"><Icon name="otp" size={28} /></div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Одноразовый код TOTP</p>
              <p className="mt-1 text-xs text-slate-500">Код проверит Keycloak после ввода пароля</p>
            </div>
          </div>
          <p className="mx-auto my-6 max-w-sm text-xs leading-5 text-slate-500">
            Телефон уже подключён? Войдите с текущим кодом из FreeOTP+.
            QR-код нужен только при подключении устройства.
          </p>
          <button
            className="primary-button mb-3"
            disabled={processing || !Auth.enabled}
             onClick={() => void authenticate("Открываем проверку TOTP Keycloak…")}
          >
            Войти с TOTP <Icon name="arrow" size={17} />
          </button>
          <button
            type="button"
            className="secondary-button mx-auto"
            disabled={!Auth.enabled || processing}
            onClick={() => void Auth.configureTotp()}
          >
            Подключить FreeOTP+ впервые
          </button>
        </div>
      );
    }

    if (activeMethod === "face") {
      return (
        <div className="text-center">
          <div className={`face-frame ${processing ? "is-scanning" : ""}`}>
            <div className="face-head" />
            <div className="face-body" />
            <i className="corner c1" /><i className="corner c2" />
            <i className="corner c3" /><i className="corner c4" />
            {processing && <span className="scan-line" />}
          </div>
          <p className="mb-5 text-xs leading-5 text-slate-500">Расположите лицо по центру кадра.<br />Работает на web и в мобильном приложении.</p>
          <BiometricConsent checked={biometricConsent} onChange={setBiometricConsent} />
          <button
            className="primary-button"
            disabled={!biometricConsent || processing}
            onClick={() => void authenticate("Открываем WebAuthn-проверку Keycloak…")}
          >
            Начать распознавание <Icon name="face" size={18} />
          </button>
        </div>
      );
    }

    if (activeMethod === "fingerprint") {
      return (
        <div className="text-center">
          <button
            className={`fingerprint-sensor ${processing ? "is-active" : ""}`}
            onClick={() => void authenticate("Открываем WebAuthn-проверку Keycloak…")}
            aria-label="Сканировать отпечаток"
            disabled={!biometricConsent || processing}
          >
            <Icon name="fingerprint" size={66} />
          </button>
          <p className="text-sm font-semibold text-slate-800">Коснитесь сенсора</p>
          <p className="mx-auto mt-2 max-w-64 text-xs leading-5 text-slate-500">Подтвердите вход отпечатком пальца на привязанном мобильном устройстве</p>
          <BiometricConsent checked={biometricConsent} onChange={setBiometricConsent} />
        </div>
      );
    }

    return (
      <div className="text-center">
        <div className="nfc-mode-switch" role="group" aria-label="Режим NFC-аутентификации">
          <button
            type="button"
            className={nfcMode === "web" ? "active" : ""}
            onClick={() => setNfcMode("web")}
          >
            Web-ридер
          </button>
          <button
            type="button"
            className={nfcMode === "mobile" ? "active" : ""}
            onClick={() => setNfcMode("mobile")}
          >
            Мобильный NFC
          </button>
        </div>
        <div className={`nfc-visual ${processing ? "is-active" : ""}`}>
          <div className="reader">
            <div className="reader-light" />
            <Icon name="nfc" size={38} />
          </div>
          <div className="key-card">
            <div className="key-chip" />
            <span>РОЛЬФ KEY</span>
          </div>
        </div>
        <p className="text-sm font-semibold text-slate-800">
          {nfcMode === "web" ? "Вставьте NFC-ключ в ридер" : "Приложите NFC-ключ к смартфону"}
        </p>
        <p className="mx-auto mt-2 max-w-72 text-xs leading-5 text-slate-500">
          {nfcMode === "web"
            ? "Не извлекайте ключ до завершения сессии."
            : "Коснитесь ключом NFC-зоны устройства. После подтверждения ключ можно убрать."}
        </p>
        <button
          className="secondary-button mt-5"
          onClick={() =>
            void authenticate(
              nfcMode === "web"
                ? "Проверяем NFC-ключ в веб-ридере…"
                : "Ожидаем касание NFC-ключа…",
            )
          }
        >
          {nfcMode === "web" ? "Проверить подключение" : "Начать считывание"}
        </button>
      </div>
    );
  };

  if (authState === "loading") {
    return (
      <main className="success-page">
        <div className="success-card">
          <div className="status-spinner loading-spinner" />
          <h1>Проверяем сессию</h1>
          <p>Перенаправляем на защищённую страницу Keycloak…</p>
        </div>
      </main>
    );
  }

  if (authState === "authenticated") {
    const notifications = apiProfile && <Notifications key={apiProfile.subject} subject={apiProfile.subject} inPortal={portalOpen} />;
    if (portalOpen) {
      return (
        <>{notifications}
        <AccessPortal
          profile={apiProfile}
          onBack={() => {
            window.history.pushState({}, "", import.meta.env.BASE_URL);
            setPortalOpen(false);
          }}
          onLogout={() => {
            if (Auth.enabled) {
              void Auth.logout();
            } else {
              window.history.replaceState({}, "", import.meta.env.BASE_URL);
              setPortalOpen(false);
              setStatusText("");
              setAuthState("anonymous");
            }
          }}
        /></>
      );
    }

    return (
      <>{notifications}<main className="success-page">
        <div className="success-card">
          <div className="success-icon"><Icon name="check" size={28} /></div>
          <div className="status-pill"><span /> Сессия активна</div>
          <h1>Добро пожаловать,<br />{Auth.enabled ? (apiProfile?.name || Auth.profile.name || Auth.profile.preferred_username) : "Рольф Рольфович"}</h1>
          <p>{Auth.enabled ? "Вы вошли через Keycloak." : `Демонстрационный вход: ${active.label}.`}</p>
          <div className="session-info">
            <div><span>Realm</span><strong>auth-sandbox</strong></div>
            <div><span>Протокол</span><strong>OpenID Connect</strong></div>
            <div><span>Пользователь</span><strong>{Auth.enabled ? Auth.profile.preferred_username : "Демо"}</strong></div>
          </div>
          {statusText && <p className="api-warning">{statusText}</p>}
          <a
            className="primary-button mb-3"
            href={portalPath}
            onClick={(event) => {
              event.preventDefault();
              window.history.pushState({}, "", portalPath);
              setPortalOpen(true);
            }}
          >
            Управление доступами <Icon name="arrow" size={18} />
          </a>
          {apiProfile && <>
            <button className="secondary-button mb-3" onClick={() => {
              setVisibleToken(Auth.accessToken); tokenDialog.current?.showModal();
            }}>Показать JWT</button>
            <dialog ref={tokenDialog} aria-labelledby="token-title" onClose={() => setVisibleToken("")}
              className="m-auto max-w-[90vw] rounded-xl p-5 backdrop:bg-black/40">
              <h2 id="token-title">JWT текущей сессии · Access Token</h2>
              <pre className="max-h-64 max-w-xl overflow-auto whitespace-pre-wrap break-all">{visibleToken}</pre>
              <form method="dialog"><button className="secondary-button">Закрыть</button></form>
            </dialog>
          </>}
          <button
            className="secondary-button mb-3"
            onClick={() => {
              if (Auth.enabled) {
                void Auth.account();
              } else {
                setStatusText("Настройка методов входа недоступна в демонстрационном режиме.");
              }
            }}
          >
            Настроить методы входа
          </button>
          <button
            className="primary-button"
            onClick={() => {
              if (Auth.enabled) {
                void Auth.logout();
              } else {
                setStatusText("");
                setAuthState("anonymous");
              }
            }}
          >
            <Icon name="logout" size={18} /> Завершить сессию
          </button>
        </div>
      </main></>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-copy">
          <div className="secure-badge"><Icon name="shield" size={13} /> ЕДИНЫЙ ВХОД</div>
          <h1>Безопасный доступ.<br /><span>На любом устройстве.</span></h1>
          <p>Современная мультиплатформенная аутентификация на базе Keycloak.</p>
        </div>
        <div className="security-note">
          <div className="note-icon"><Icon name="lock" size={17} /></div>
          <div>
            <strong>Защищено Keycloak</strong>
            <span>OpenID Connect · OAuth 2.0</span>
          </div>
        </div>
        <div className="orb orb-one" />
        <div className="orb orb-two" />
      </aside>

      <section className="auth-area">
        <header
          style={{
            minHeight: "calc(88px + env(safe-area-inset-top, 0px))",
            paddingTop: "max(24px, env(safe-area-inset-top, 0px))",
          }}
        >
          <div className="mobile-brand"><Brand /></div>
          <div className="demo-status"><span /> DEMO REALM · РОЛЬФ ИДЕНТИТИ</div>
          <a className="help-button" href="/wiki/"><Icon name="help" size={18} /> Помощь</a>
        </header>

        <div className="auth-layout">
          <nav className="method-nav" aria-label="Способы входа">
            <p>СПОСОБ ВХОДА</p>
            {methods.map((method) => (
              <button
                key={method.id}
                className={activeMethod === method.id ? "active" : ""}
                onClick={() => switchMethod(method.id)}
              >
                <span className="method-icon"><Icon name={method.id} size={19} /></span>
                <span className="method-label"><strong>{method.label}</strong><small>{method.description}</small></span>
                <span className="mobile-method-label">{method.mobileLabel}</span>
                <Icon name="chevron" size={15} />
              </button>
            ))}
          </nav>

          <div className="auth-card" style={{ minHeight: 540 }}>
            <div className="card-heading">
              <span className="heading-icon"><Icon name={activeMethod} size={22} /></span>
              <div>
                <h2>{activeMethod === "password" ? "Войти в аккаунт" : active.label}</h2>
                <p>{activeMethod === "password" ? "Используйте корпоративные данные" : active.description}</p>
              </div>
            </div>
            <div className="card-content">{renderMethod()}</div>
            {(processing || statusText) && (
              <div className={`process-status ${processing ? "loading" : ""}`}>
                <span className="status-spinner" />
                {statusText}
              </div>
            )}
            <div className="card-footer">
              <Icon name="lock" size={12} />
              Ваши данные зашифрованы и защищены
            </div>
          </div>
        </div>

        <footer>
          <span>© 2026 РОЛЬФ Идентити</span>
          <div>
            <button onClick={() => setInfoModal("privacy")}>Конфиденциальность</button>
            <button onClick={() => setInfoModal("security")}>Безопасность</button>
          </div>
        </footer>
      </section>

      {showPasswordHelp && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowPasswordHelp(false);
          }}
        >
          <section
            className="support-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="password-help-title"
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowPasswordHelp(false)}
              aria-label="Закрыть"
            >
              <Icon name="close" size={20} />
            </button>
            <div className="modal-icon"><Icon name="help" size={25} /></div>
            <h2 id="password-help-title">Восстановление пароля</h2>
            <p>
              Обратитесь к администратору системы по адресу{" "}
              <a href="mailto:sd@rolf.ru">sd@rolf.ru</a>
            </p>
            <button
              type="button"
              className="primary-button"
              onClick={() => setShowPasswordHelp(false)}
            >
              Понятно
            </button>
          </section>
        </div>
      )}

      {infoModal && (
        <InfoModal type={infoModal} onClose={() => setInfoModal(null)} />
      )}
    </main>
  );
}

function InfoModal({
  type,
  onClose,
}: {
  type: "privacy" | "security";
  onClose: () => void;
}) {
  const isPrivacy = type === "privacy";

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="support-modal legal-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${type}-modal-title`}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Закрыть">
          <Icon name="close" size={20} />
        </button>
        <div className="legal-modal-heading">
          <div className="modal-icon"><Icon name={isPrivacy ? "lock" : "shield"} size={25} /></div>
          <div>
            <span>РОЛЬФ ИДЕНТИТИ</span>
            <h2 id={`${type}-modal-title`}>
              {isPrivacy ? "Конфиденциальность" : "Безопасность учётной записи"}
            </h2>
          </div>
        </div>

        {isPrivacy ? (
          <div className="legal-modal-content">
            <p>
              Портал обрабатывает только данные, необходимые для аутентификации,
              отображения профиля и управления доступами.
            </p>
            <div className="legal-points">
              <article>
                <strong>Какие данные используются</strong>
                <span>Логин, ФИО, табельный номер, организационное назначение, роли и история заявок.</span>
              </article>
              <article>
                <strong>Цель обработки</strong>
                <span>Проверка личности, предоставление согласованных прав и ведение обязательного аудита.</span>
              </article>
              <article>
                <strong>Защита данных</strong>
                <span>Пароли, токены, биометрические шаблоны и секреты интеграций в портале не отображаются.</span>
              </article>
              <article>
                <strong>Обращения</strong>
                <span>По вопросам обработки данных обратитесь к администратору: <a href="mailto:sd@rolf.ru">sd@rolf.ru</a>.</span>
              </article>
            </div>
          </div>
        ) : (
          <div className="legal-modal-content">
            <p>
              Доступ защищён Keycloak, многофакторной аутентификацией и проверкой
              организационного контекста пользователя.
            </p>
            <div className="legal-points">
              <article>
                <strong>Не передавайте данные входа</strong>
                <span>Никому не сообщайте пароль, одноразовый код, refresh token или данные аппаратного ключа.</span>
              </article>
              <article>
                <strong>Проверяйте устройство</strong>
                <span>Используйте только разрешённые корпоративные устройства и завершайте сессию после работы.</span>
              </article>
              <article>
                <strong>Минимальные привилегии</strong>
                <span>Запрашивайте только необходимые роли, область доступа и минимальный срок действия.</span>
              </article>
              <article>
                <strong>Сообщите об инциденте</strong>
                <span>При подозрительной активности завершите сессию и обратитесь в поддержку: <a href="mailto:sd@rolf.ru">sd@rolf.ru</a>.</span>
              </article>
            </div>
          </div>
        )}

        <button type="button" className="primary-button" onClick={onClose}>
          Понятно
        </button>
      </section>
    </div>
  );
}

function AccessPortal({
  profile,
  onBack,
  onLogout,
}: {
  profile: ApiProfile | null;
  onBack: () => void;
  onLogout: () => void;
}) {
  const [selectedScope, setSelectedScope] = useState("dc-veshki-new-sales");
  const [branchesOpen, setBranchesOpen] = useState(true);
  const [veshkiOpen, setVeshkiOpen] = useState(true);
  const displayName = profile?.name || "Рольф Рольфович";
  const displayLogin = profile?.username || "user.demo";
  const displayRole = profile?.roles[0] || "ПК НА на ДЦ Вешки";

  return (
    <main className="portal-shell">
      <aside className="portal-sidebar">
        <Brand />
        <nav aria-label="Навигация портала">
          <button className="active"><Icon name="shield" size={18} /> Обзор</button>
          <button><Icon name="lock" size={18} /> Мои доступы</button>
          <button><Icon name="arrow" size={18} /> Мои заявки</button>
        </nav>
        <div className="portal-profile">
          <span>РР</span>
          <div><strong>{displayName}</strong><small>{displayLogin} · {profile?.email || "email не указан"} {profile?.emailVerified ? "· подтверждён" : "· не подтверждён"}</small></div>
        </div>
      </aside>

      <section className="portal-content">
        <header className="portal-header">
          <div>
            <p>ПОРТАЛ УПРАВЛЕНИЯ ДОСТУПАМИ</p>
            <h1>Добро пожаловать, {displayName.split(" ")[0]}</h1>
          </div>
          <div className="portal-header-actions">
            <button onClick={onBack}>Вернуться к профилю</button>
            <button className="portal-logout" onClick={onLogout}><Icon name="logout" size={17} /> Выйти</button>
          </div>
        </header>

        <div className="portal-body">
          {profile?.username && <AccessRequests login={profile.username} approver={profile.roles.includes("access.approver")} />}
          <section className="portal-welcome">
            <div>
              <span className="portal-eyebrow">ЦЕНТР ДОСТУПА</span>
              <h2>Ваши права под контролем</h2>
              <p>Просматривайте активные доступы и следите за статусом заявок в едином пространстве.</p>
            </div>
            <button onClick={() => document.getElementById("access-tree")?.scrollIntoView({ behavior: "smooth" })}>
              <Icon name="arrow" size={18} /> Создать заявку
            </button>
          </section>

          <section className="portal-metrics" aria-label="Сводка">
            <article><span>Активные доступы</span><strong>12</strong><small>в 4 системах</small></article>
            <article><span>Заявки в работе</span><strong>2</strong><small>На согласовании</small></article>
            <article><span>Истекают скоро</span><strong>1</strong><small>в течение 14 дней</small></article>
          </section>

          <div className="portal-grid">
            <section className="portal-panel user-context-panel">
              <div className="portal-panel-heading">
                <div><h2>Текущий пользователь</h2><p>Данные сотрудника и активное назначение</p></div>
                <span className="source-badge">{profile ? "KEYCLOAK / API" : "SAP HR · DEMO"}</span>
              </div>
              <div className="user-context-head">
                <span>РР</span>
                <div>
                  <strong>{displayName}</strong>
                  <p>{displayLogin} · Табельный номер SYN-1008</p>
                </div>
                <span className="assignment-status">Назначение активно</span>
              </div>
              <dl className="user-context-grid">
                <div><dt>Юридическое лицо</dt><dd>АО «Рольф»</dd></div>
                <div><dt>Филиал</dt><dd>Московский филиал</dd></div>
                <div><dt>Дилерский центр</dt><dd>ДЦ «Вешки»</dd></div>
                <div><dt>Подразделение</dt><dd>Продажи новых автомобилей</dd></div>
                <div><dt>Направление</dt><dd>Продажа новых автомобилей</dd></div>
                <div><dt>Бренды</dt><dd>BMW · MINI</dd></div>
                <div className="wide"><dt>Активная роль</dt><dd>{displayRole}</dd></div>
                <div><dt>График</dt><dd>5/2 · 09:00–18:00</dd></div>
                <div><dt>Тип устройства</dt><dd>Офисный ПК</dd></div>
              </dl>
            </section>

            <section className="portal-panel">
              <div className="portal-panel-heading">
                <div><h2>Текущие доступы</h2><p>Назначенные системы и роли</p></div>
                <button>Все доступы</button>
              </div>
              <div className="access-row">
                <span className="access-logo">К</span>
                <div><strong>Корпоративный портал</strong><small>ПК НА на ДЦ Вешки</small></div>
                <span className="access-status">Активен</span>
              </div>
              <div className="access-row">
                <span className="access-logo muted">1С</span>
                <div><strong>1С: Документооборот</strong><small>Пользователь</small></div>
                <span className="access-status">Активен</span>
              </div>
            </section>

            <section className="portal-panel">
              <div className="portal-panel-heading">
                <div><h2>Последние заявки</h2><p>Текущий статус обработки</p></div>
              </div>
              <div className="request-card">
                <div><span>REQ-2026-0142</span><time>12 марта 2026</time></div>
                <strong>Доступ к CRM</strong>
                <p>Роль: Менеджер по продажам</p>
                <span className="request-status">На согласовании</span>
              </div>
            </section>
          </div>

          <section className="portal-panel access-tree-panel" id="access-tree">
            <div className="portal-panel-heading">
              <div>
                <h2>Выбор области доступа</h2>
                <p>Выберите организацию, ДЦ и подразделение для новой заявки</p>
              </div>
              <span className="tree-step">ШАГ 1 ИЗ 4</span>
            </div>
            <div className="access-tree-layout">
              <div className="access-tree" role="tree" aria-label="Организационная структура АО Рольф">
                <div className="tree-node root" role="treeitem" aria-expanded="true">
                  <span className="tree-toggle open"><Icon name="chevron" size={13} /></span>
                  <span className="tree-symbol">Р</span>
                  <span><strong>АО «Рольф»</strong><small>Холдинг</small></span>
                </div>
                <div className="tree-children">
                  <button
                    className="tree-node"
                    role="treeitem"
                    aria-expanded={branchesOpen}
                    onClick={() => setBranchesOpen((open) => !open)}
                  >
                    <span className={`tree-toggle ${branchesOpen ? "open" : ""}`}><Icon name="chevron" size={13} /></span>
                    <span className="tree-symbol neutral">Ф</span>
                    <span><strong>Филиалы</strong><small>Дилерские и сервисные центры</small></span>
                  </button>
                  {branchesOpen && (
                    <div className="tree-children">
                      <button
                        className="tree-node"
                        role="treeitem"
                        aria-expanded={veshkiOpen}
                        onClick={() => setVeshkiOpen((open) => !open)}
                      >
                        <span className={`tree-toggle ${veshkiOpen ? "open" : ""}`}><Icon name="chevron" size={13} /></span>
                        <span className="tree-symbol neutral">ДЦ</span>
                        <span><strong>ДЦ «Вешки»</strong><small>DC-002 · Московский филиал</small></span>
                      </button>
                      {veshkiOpen && (
                        <div className="tree-children leaf-list">
                          {[
                            ["dc-veshki-new-sales", "Продажи новых автомобилей", "new_sales"],
                            ["dc-veshki-used-sales", "Продажа автомобилей с пробегом", "used_sales"],
                            ["dc-veshki-service", "Сервис", "service"],
                            ["dc-veshki-parts", "Отдел запчастей", "parts_sales"],
                            ["dc-veshki-warehouse", "Склад", "warehouse"],
                          ].map(([id, label, code]) => (
                            <button
                              key={id}
                              className={`tree-node leaf ${selectedScope === id ? "selected" : ""}`}
                              role="treeitem"
                              aria-selected={selectedScope === id}
                              onClick={() => setSelectedScope(id)}
                            >
                              <span className="tree-radio">{selectedScope === id && <span />}</span>
                              <span><strong>{label}</strong><small>{code}</small></span>
                              {selectedScope === id && <Icon name="check" size={16} />}
                            </button>
                          ))}
                        </div>
                      )}
                      <button
                        className="tree-node"
                        role="treeitem"
                        aria-selected={selectedScope === "dc-pulkovo"}
                        onClick={() => setSelectedScope("dc-pulkovo")}
                      >
                        <span className="tree-toggle" />
                        <span className="tree-symbol neutral">ДЦ</span>
                        <span><strong>ДЦ «Пулково»</strong><small>DC-001 · Санкт-Петербургский филиал</small></span>
                      </button>
                    </div>
                  )}
                  <button
                    className="tree-node"
                    role="treeitem"
                    aria-selected={selectedScope === "head-office"}
                    onClick={() => setSelectedScope("head-office")}
                  >
                    <span className="tree-toggle" />
                    <span className="tree-symbol neutral">ГО</span>
                    <span><strong>Головная организация</strong><small>Контакт-центр, безопасность, HR, IT и финансы</small></span>
                  </button>
                </div>
              </div>
              <aside className="scope-summary">
                <span className="scope-summary-label">ВЫБРАННАЯ ОБЛАСТЬ</span>
                <h3>{selectedScope === "dc-veshki-new-sales" ? "Продажи новых автомобилей" : "Организационная единица"}</h3>
                <dl>
                  <div><dt>Организация</dt><dd>АО «Рольф»</dd></div>
                  <div><dt>ДЦ</dt><dd>{selectedScope === "head-office" ? "Не применяется" : selectedScope === "dc-pulkovo" ? "Пулково" : "Вешки"}</dd></div>
                  <div><dt>Код области</dt><dd>{selectedScope}</dd></div>
                  <div><dt>Текущая роль</dt><dd>{displayRole}</dd></div>
                </dl>
                <p><Icon name="shield" size={15} /> Роль и срок будут выбраны на следующем шаге. Доступ выдаётся только после согласования.</p>
                <button>Продолжить к выбору роли <Icon name="arrow" size={16} /></button>
              </aside>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

function PrimaryButton({ processing }: { processing: boolean }) {
  return (
    <button type="submit" className="primary-button" disabled={processing}>
      {processing ? "Проверка…" : "Войти в систему"}
      {!processing && <Icon name="arrow" size={17} />}
    </button>
  );
}

function BiometricConsent({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="biometric-consent">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        Я даю согласие на передачу и обработку моих биометрических данных для
        подтверждения личности в РОЛЬФ Идентити.
        <small>Согласие можно отозвать в настройках профиля.</small>
      </span>
    </label>
  );
}
