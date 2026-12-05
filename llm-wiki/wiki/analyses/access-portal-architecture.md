---
title: Access Portal Architecture
date: 2026-12-04
tags: [architecture, access-portal, keycloak, oidc, rbac]
---

# Архитектура портала управления доступами

## Обзор

Портал управления доступами — отдельный frontend, который использует
Keycloak как Identity Provider. Основное приложение и access portal разделяют
realm `auth-sandbox`, но остаются независимыми пользовательскими интерфейсами.

```mermaid
flowchart LR
    U[Пользователь<br/>Browser / Phone]
    P[Access Portal<br/>React + Vite<br/>:3100]
    A[Основное приложение<br/>React + Vite<br/>:3000]
    K[Keycloak<br/>Realm auth-sandbox<br/>:8080/auth]
    B[Backend API<br/>JWT validation<br/>:3001]
    D[(Production DB<br/>заявки, роли, аудит)]
    S[SMTP / Corporate Directory]

    U -->|HTTPS / LAN| P
    U -->|HTTPS / LAN| A
    P -->|Authorization Code + PKCE| K
    A -->|Authorization Code + PKCE| K
    P -->|Bearer access token| B
    A -->|Bearer access token| B
    B -->|JWKS + issuer validation| K
    B --> D
    K -->|verify email / reset / notifications| S
```

## Компоненты

### Access Portal

Отдельное React-приложение в `access-portal/`. Его ответственность:

- отображать заявки на доступ;
- показывать каталог систем и ролей;
- предоставлять интерфейсы пользователя, согласующего и администратора;
- показывать статусы и аудит;
- не принимать решение об авторизации только на основании UI-переключателя.

В текущей demo-версии данные заявки находятся в состоянии браузера. Это
позволяет показать пользовательские кейсы без базы данных. Перед production
необходимо заменить mock-операции вызовами backend API.

### Keycloak

Keycloak отвечает за:

- аутентификацию пользователей;
- Authorization Code Flow с PKCE;
- хранение пользователей, email, ролей и групп;
- WebAuthn/passkeys;
- выдачу и обновление JWT;
- подтверждение корпоративной почты;
- публикацию OIDC discovery и JWKS.

Основной realm — `auth-sandbox`. Прикладные роли передаются в
`realm_access.roles`, группы — в claim `groups`, а корпоративная почта — в
`email` и `email_verified`.

### Backend API

Backend является доверенной границей авторизации. Для каждого защищённого
запроса он:

1. извлекает Bearer access token;
2. проверяет подпись по JWKS;
3. проверяет `iss`, `exp` и `azp`;
4. проверяет подтверждение корпоративного email;
5. вычисляет permissions из ролей и групп;
6. применяет серверную проверку области действия;
7. пишет изменения в аудит.

Frontend не должен считаться источником полномочий: скрытие кнопки не заменяет
проверку API.

### База данных

В production база данных должна хранить:

- заявки и версии заявок;
- маршруты согласования;
- системы и владельцев систем;
- назначения ролей;
- сроки действия доступов;
- решения согласующих;
- неизменяемые audit events.

JWT не является базой данных. Claim `sub` используется как стабильный
идентификатор пользователя, а email — как изменяемый контактный атрибут.

## Роли и потоки

```mermaid
sequenceDiagram
    actor User as Пользователь
    participant Portal as Access Portal
    participant KC as Keycloak
    participant API as Backend API
    participant Approver as Согласующий
    participant Admin as Администратор
    participant DB as DB/Audit

    User->>Portal: Открывает портал
    Portal->>KC: Authorization Code + PKCE
    KC-->>Portal: Access/ID token
    Portal->>API: GET /me с Bearer token
    API->>KC: Проверка JWT/JWKS
    API-->>Portal: Профиль, роли, permissions
    User->>Portal: Создаёт заявку
    Portal->>API: POST /access-requests
    API->>DB: Сохраняет заявку и audit event
    Approver->>Portal: Открывает входящие заявки
    Portal->>API: POST approve/reject
    API->>DB: Сохраняет решение
    Admin->>Portal: Проверяет роли и аудит
    Portal->>API: GET catalog/users/audit
```

### Пользователь

Может создавать заявки на роль, указывать срок и обоснование, видеть только
свои заявки и активные доступы.

### Согласующий

Видит заявки своей зоны ответственности и может одобрить, отклонить или
запросить уточнение. Самосогласование запрещено.

### Администратор

Управляет каталогом систем, политиками, владельцами и аудитом. Администратор
не должен обходить согласование обычной выдачей доступа.

## Состояния заявки

```text
Черновик
   |
   v
На согласовании ---> Отклонена
   |
   v
Одобрена
   |
   v
Исполнена ---> Истекла
```

Переходы должны выполняться backend-транзакцией и фиксироваться с указанием
инициатора, времени, причины и версии заявки.

## Локальный запуск

| Компонент | URL | Назначение |
|---|---|---|
| Основное приложение | `https://192.168.1.24` | OIDC-вход и портал |
| Access Portal | `http://localhost:3100` | Управление заявками |
| Keycloak | `https://192.168.1.24/auth` | Аутентификация и realm |
| Backend health | `https://192.168.1.24/api/health` | Проверка API через nginx |

Два compose-проекта нельзя запускать одновременно на одинаковых host-портах.
Если `3000` или `8080` уже заняты, используйте работающий экземпляр или
назначьте второму проекту отдельные порты.

Для телефона в одной сети предпочтителен единый HTTPS origin через reverse
proxy. Не публикуйте Keycloak и backend отдельными внешними HTTP-портами.

## Границы безопасности

- пароль вводится только на странице Keycloak;
- access token проверяется backend, а не только frontend;
- роли из JWT используются для policy checks, но не заменяют объектную
  проверку области действия;
- email считается доверенным только при `email_verified=true`;
- refresh token нельзя помещать в URL или журнал;
- токены нельзя сохранять в Git, wiki или серверные логи;
- локальный demo password не используется в production;
- для production необходимы HTTPS, SMTP, внешняя БД, secret manager и
  централизованный audit storage.

Связанные страницы: [[keycloak-realms]], [[keycloak-users]],
[[keycloak-corporate-email]], [[keycloak-authorization-services]],
[[keycloak-sessions-tokens-credentials]].
