# Auth Sandbox

Демонстрационный стенд аутентификации на Keycloak 26 и статическом web-клиенте.
Клиент использует Authorization Code Flow с PKCE и не получает пароль пользователя.

> Стенд предназначен только для локальной разработки. `start-dev`, демонстрационный
> пользователь и HTTP нельзя использовать в production.

## Запуск

1. Создайте локальный файл окружения:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Замените пароль администратора в `.env`.
3. Запустите сервисы:

   ```powershell
   docker compose up -d
   docker compose ps
   ```

4. Откройте <http://localhost:3000>.

## Локальные ссылки и учётные данные

> Все данные ниже предназначены только для локального синтетического стенда.
> Не используйте эти пароли в production и не публикуйте реальные credentials
> в README или Git.

### Приложения

| Назначение | Ссылка |
|---|---|
| Web-клиент CRM/Auth Sandbox | <http://localhost:3000> |
| Keycloak | <http://localhost:8080/auth/> |
| Административная консоль Keycloak | <http://localhost:8080/auth/admin/> |
| Realm `rolf-local` | <http://localhost:8080/auth/realms/rolf-local> |
| OIDC discovery | <http://localhost:8080/auth/realms/rolf-local/.well-known/openid-configuration> |
| OIDC authorization endpoint | <http://localhost:8080/auth/realms/rolf-local/protocol/openid-connect/auth> |
| OIDC token endpoint | <http://localhost:8080/auth/realms/rolf-local/protocol/openid-connect/token> |
| OIDC userinfo endpoint | <http://localhost:8080/auth/realms/rolf-local/protocol/openid-connect/userinfo> |
| OIDC logout endpoint | <http://localhost:8080/auth/realms/rolf-local/protocol/openid-connect/logout> |

### Администратор Keycloak

```text
Realm: master
Логин: admin
Пароль: значение KC_BOOTSTRAP_ADMIN_PASSWORD при первом запуске
```

Для управления пользователями и ролями после входа переключитесь на realm
`rolf-local`. Для остальных окружений используйте соответствующий realm из
таблицы в wiki.

### Пользователи стенда

Исходные демонстрационные пользователи:

```text
Логины: demo-user, demo-admin, demo-manager, demo-analyst, demo-operator
Пароль: demo-pass
```

Синтетические пользователи ролевой модели:

```text
Логины: synth-*
Пароль: demo-pass
```

Полный перечень синтетических учётных записей, операционных групп, ДЦ,
направлений и графиков находится в
[`../llm-wiki/wiki/entities/entity-rolf-keycloak-realm.md`](../llm-wiki/wiki/entities/entity-rolf-keycloak-realm.md).

Для тестирования можно использовать, например:

```text
synth-sales-bmw
synth-finance
synth-mechanic-1
synth-security-guard
synth-parts-procurement
synth-contact-night
synth-branch-manager
```

После входа в административную консоль список пользователей находится в:

```text
Realm rolf-local → Users → Users
```

Дополнительные пользователи используют тот же локальный пароль `demo-pass`:

| Пользователь | Realm role | Group claim |
|---|---|---|
| `demo-admin` | `sandbox-admin` | `/teams/platform` |
| `demo-manager` | `manager` | `/teams/platform` |
| `demo-analyst` | `analyst` | `/teams/data` |
| `demo-operator` | `operator` | `/teams/operations` |
| `demo-user` | `viewer` | `/external/demo` |

При первом импорте создаётся realm `rolf-local`. Чтобы повторить импорт с чистого
состояния, удалите контейнер Keycloak и создайте его заново.

## Проверки

```powershell
python -m unittest discover -s tests -v
```

Для отдельной проверки развёрнутого HTTPS-адреса с проверкой сертификата:

```powershell
$env:TEST_HTTPS_URL = "https://192.168.1.24/"
python -m unittest discover -s tests -p test_https_endpoint.py -v
Remove-Item Env:TEST_HTTPS_URL
```

Без `TEST_HTTPS_URL` эта сетевая проверка пропускается. Сертификат должен быть
доверенным и соответствовать указанному адресу; обход проверки TLS не используется.

После запуска контейнеров:

```powershell
./tests/smoke.ps1
```

Тесты проверяют:

- JSON realm и безопасные параметры OIDC-клиента;
- наличие локальных ресурсов HTML;
- синтаксис JavaScript;
- валидность Docker Compose без запуска Docker Engine;
- структуру, frontmatter и wikilinks базы знаний;
- исключение файла с персональными данными из Git.

Интеграционный smoke-тест дополнительно выполняет реальный Authorization Code Flow
с PKCE для `demo-user`, проверяет ID token, UserInfo, refresh/logout и подтверждает
запрет password grant, implicit flow и постороннего redirect URI.
Также пять пользователей одновременно проходят независимые PKCE-сессии с
проверкой ролей и групп в JWT, UserInfo, уникальных subject и logout.

## Авторизация

Панель строит демонстрационную матрицу разрешений из JWT через
`web-client/js/policy.mjs`. Политика централизована и покрыта unit-тестами:

- `sandbox-admin` — все демонстрационные разрешения;
- `manager` — чтение пользователей и отчётов;
- `analyst` или `/teams/data` — чтение отчётов;
- `operator` или `/teams/operations` — выполнение операций;
- любой аутентифицированный пользователь — чтение собственного профиля.

Это клиентская демонстрация UX, а не защита API. Реальный backend обязан независимо
проверять подпись, issuer, audience/authorized party, срок JWT и необходимые claims.

## Методы аутентификации

- Логин и пароль вводятся только на странице Keycloak.
- TOTP подключается в Account Console и проверяется Keycloak.
- Face ID, Touch ID, Windows Hello и аппаратные ключи работают через WebAuthn.
  WebAuthn намеренно не сообщает сайту, использовалось лицо или отпечаток.
- Произвольные NFC/RFID-карты не являются методом OIDC-аутентификации. Для стенда
  под NFC подразумевается FIDO2 security key.

## Персональные данные

Инструкции по безопасной настройке и предварительный план подготовки к 152-ФЗ:
[`SECURITY_AND_152FZ.md`](SECURITY_AND_152FZ.md).

`persons.json` не используется приложением и исключён через `.gitignore`. Файл
содержит персональные данные сотрудников. Перед переносом или публикацией его
необходимо удалить из поставки либо обезличить согласно правилам владельца данных.
