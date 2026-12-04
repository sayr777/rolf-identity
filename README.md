# РОЛЬФ Идентити

Единый демонстрационный стенд идентификации:

- React 19 + Vite + Tailwind CSS — интерфейс из Figma Make;
- Keycloak 26 — OpenID Connect Authorization Code Flow с PKCE;
- Node.js API — серверная проверка подписи JWT, issuer, срока и `azp`;
- nginx — раздача SPA и reverse proxy `/api`;
- LLM Wiki — встроенная база знаний по адресу `/wiki/`.

> Стенд предназначен для локальной разработки. Демонстрационные пароли,
> `start-dev` и HTTP нельзя использовать в production.

## Быстрый запуск

```powershell
Copy-Item .env.example .env
# Замените пароль администратора в .env
docker compose up -d --build --wait
```

Откройте:

- приложение: <http://localhost:3000>;
- база знаний: <http://localhost:3000/wiki/>;
- API health: <http://localhost:3000/api/health>;
- Keycloak Admin Console: <http://localhost:8080/auth/admin/>.

Администратор Keycloak задаётся переменными
`KC_BOOTSTRAP_ADMIN_USERNAME` и `KC_BOOTSTRAP_ADMIN_PASSWORD` в `.env`.
Демо-пользователи realm `auth-sandbox` не имеют доступа к административной
консоли.

Демонстрационный пользователь: `demo-user`, пароль: `demo-pass`.

| Пользователь | Realm role | Group claim |
|---|---|---|
| `demo-admin` | `sandbox-admin` | `/teams/platform` |
| `demo-manager` | `manager` | `/teams/platform` |
| `demo-analyst` | `analyst` | `/teams/data` |
| `demo-operator` | `operator` | `/teams/operations` |
| `demo-user` | `viewer` | `/external/demo` |

Все пользователи используют локальный демонстрационный пароль `demo-pass`.

## Архитектура

```text
Browser :3000
  ├─ React SPA
  ├─ /wiki/
  ├─ /api/* ──nginx──> Node API :3001
  └─ OIDC redirect ──> Keycloak :8080
                         └─ realm auth-sandbox
```

Пароль и коды TOTP вводятся только на странице Keycloak. SPA получает токены
через Authorization Code Flow с PKCE. API независимо проверяет access token по
JWKS Keycloak и вычисляет разрешения из ролей и групп.

Экран логина Keycloak оформлен собственной темой `keycloak/themes/rolf`.
Таким образом, форма совпадает с интерфейсом приложения, но логин и пароль
обрабатываются только сервером идентификации.

## Локальная разработка

```powershell
corepack enable
pnpm install
pnpm dev
```

В другом терминале:

```powershell
pnpm dev:api
```

Для входа также должен работать Keycloak на `http://localhost:8080/auth`.
Vite проксирует `/api` на `http://localhost:3001`.

## Проверки

```powershell
pnpm typecheck
pnpm build
pnpm test
python -m unittest discover -s tests -v
```

Полный интеграционный тест после запуска Docker:

```powershell
./tests/smoke.ps1
```

Он проверяет frontend, wiki, backend API, OIDC discovery, PKCE, запрет password
grant и implicit flow, UserInfo, refresh/logout, серверную валидацию JWT и пять
параллельных пользовательских сессий.

## Методы входа

- логин и пароль — стандартная форма Keycloak;
- TOTP — настраивается в Keycloak Account Console;
- Face ID, Touch ID, Windows Hello и аппаратные ключи — через WebAuthn;
- под NFC в стенде подразумевается FIDO2 security key;
- QR-интерфейс демонстрационный и передаёт управление защищённому OIDC flow.

WebAuthn не сообщает сайту, использовалось лицо или отпечаток: биометрическую
проверку выполняет устройство.

## Безопасность данных

`persons.json` намеренно не переносится и исключён через `.gitignore`, поскольку
может содержать персональные данные. В репозитории не должны храниться реальные
учётные данные, токены и `.env`.
