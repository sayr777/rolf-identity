import { FormEvent, useEffect, useState } from "react";

import Auth from "./auth";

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
  const [processing, setProcessing] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [twoFactorStep, setTwoFactorStep] = useState<"phone" | "code">("phone");
  const [phoneNumber, setPhoneNumber] = useState(() => {
    return window.localStorage.getItem("rolf-identity-phone") || "+7 999 123-45-67";
  });
  const [phoneError, setPhoneError] = useState("");
  const [authState, setAuthState] = useState<"loading" | "anonymous" | "authenticated" | "error">("loading");
  const [, setApiProfile] = useState<ApiProfile | null>(null);
  const [statusText, setStatusText] = useState("");
  const [scannerCode, setScannerCode] = useState("");
  const [biometricConsent, setBiometricConsent] = useState(true);
  const [nfcMode, setNfcMode] = useState<"web" | "mobile">("web");
  const [showPasswordHelp, setShowPasswordHelp] = useState(false);
  const [portalOpen, setPortalOpen] = useState(() => window.location.pathname === portalPath);

  const active = methods.find((method) => method.id === activeMethod)!;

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
          <p className="credential-note">
            Пароль вводится только на защищённой странице Keycloak и не передаётся этому приложению.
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
      if (twoFactorStep === "phone") {
        return (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              requestPushCode();
            }}
          >
            <label className="field-label">
              <span>Номер телефона</span>
              <input
                required
                type="tel"
                inputMode="tel"
                value={phoneNumber}
                onChange={(event) => {
                  setPhoneNumber(event.target.value);
                  if (phoneError) setPhoneError("");
                }}
                placeholder="+7 000 000-00-00"
                autoComplete="tel"
                aria-invalid={Boolean(phoneError)}
                aria-describedby={phoneError ? "phone-error" : undefined}
              />
            </label>
            {phoneError && (
              <p id="phone-error" className="phone-error" role="alert">
                {phoneError}
              </p>
            )}
            <p className="mt-3 mb-6 text-xs leading-5 text-slate-500">
              Этот номер сохранён в профиле. На него будет отправлено push-уведомление с кодом.
            </p>
            <button type="submit" className="primary-button" disabled={processing}>
              {processing ? "Отправляем…" : "Получить код в push"}
              {!processing && <Icon name="arrow" size={17} />}
            </button>
          </form>
        );
      }

      return (
        <div>
          <div className="method-visual">
            <div className="phone-icon"><Icon name="otp" size={28} /></div>
            <div>
              <p className="text-sm font-semibold text-slate-800">Подтвердите вход</p>
              <p className="mt-1 text-xs text-slate-500">Код отправлен в push на {phoneNumber}</p>
            </div>
          </div>
          <div className="mt-5 text-center">
            <p className="text-xs font-semibold text-slate-700">Введите шестизначный код</p>
            <p className="mt-1 text-[11px] text-slate-500">Код указан в push-уведомлении РОЛЬФ Идентити</p>
          </div>
          <div className="my-6 flex justify-center gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                aria-label={`Цифра ${index + 1}`}
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(event) => {
                  const next = [...otp];
                  next[index] = event.target.value.replace(/\D/g, "");
                  setOtp(next);
                }}
                className="otp-input"
              />
            ))}
          </div>
          <button
            className="primary-button"
            disabled={otp.some((digit) => !digit) || processing}
            onClick={() => authenticate("Проверяем одноразовый код…")}
          >
            Подтвердить код <Icon name="arrow" size={17} />
          </button>
          <button
            type="button"
            className="mx-auto mt-4 block text-xs font-semibold text-red-700 hover:text-red-900"
            onClick={() => {
              setTwoFactorStep("phone");
              setOtp(["", "", "", "", "", ""]);
              setStatusText("");
            }}
          >
            Изменить номер телефона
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
          <p>Подключаемся к Keycloak и backend API…</p>
        </div>
      </main>
    );
  }

  if (authState === "authenticated") {
    if (portalOpen) {
      return (
        <AccessPortal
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
        />
      );
    }

    return (
      <main className="success-page">
        <div className="success-card">
          <div className="success-icon"><Icon name="check" size={28} /></div>
          <div className="status-pill"><span /> Сессия активна</div>
          <h1>Добро пожаловать,<br />Рольф Рольфович</h1>
          <p>Аутентификация успешно выполнена через <strong>{active.label}</strong>.</p>
          <div className="session-info">
            <div><span>Realm</span><strong>auth-sandbox</strong></div>
            <div><span>Протокол</span><strong>OpenID Connect</strong></div>
            <div><span>Роль</span><strong>ПК НА на ДЦ Вешки</strong></div>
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
            Перейти в портал <Icon name="arrow" size={18} />
          </a>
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
      </main>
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
          <div><button>Конфиденциальность</button><button>Безопасность</button></div>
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
    </main>
  );
}

function AccessPortal({ onBack, onLogout }: { onBack: () => void; onLogout: () => void }) {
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
          <div><strong>Рольф Рольфович</strong><small>user.demo</small></div>
        </div>
      </aside>

      <section className="portal-content">
        <header className="portal-header">
          <div>
            <p>ПОРТАЛ УПРАВЛЕНИЯ ДОСТУПАМИ</p>
            <h1>Добро пожаловать, Рольф</h1>
          </div>
          <div className="portal-header-actions">
            <button onClick={onBack}>Вернуться к профилю</button>
            <button className="portal-logout" onClick={onLogout}><Icon name="logout" size={17} /> Выйти</button>
          </div>
        </header>

        <div className="portal-body">
          <section className="portal-welcome">
            <div>
              <span className="portal-eyebrow">ЦЕНТР ДОСТУПА</span>
              <h2>Ваши права под контролем</h2>
              <p>Просматривайте активные доступы и следите за статусом заявок в едином пространстве.</p>
            </div>
            <button><Icon name="arrow" size={18} /> Создать заявку</button>
          </section>

          <section className="portal-metrics" aria-label="Сводка">
            <article><span>Активные доступы</span><strong>12</strong><small>в 4 системах</small></article>
            <article><span>Заявки в работе</span><strong>2</strong><small>На согласовании</small></article>
            <article><span>Истекают скоро</span><strong>1</strong><small>в течение 14 дней</small></article>
          </section>

          <div className="portal-grid">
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
