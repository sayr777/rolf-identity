---
title: Access Portal Data Flow Diagram
date: 2026-12-04
tags: [dfd, data-flow, access-portal, security, architecture]
---

# DFD портала управления доступами

## Назначение диаграммы

DFD показывает, какие данные проходят между пользователем, frontend,
Keycloak, backend API, базой заявок и внешними сервисами. Диаграмма описывает
потоки данных, а не сетевые маршруты и не последовательность экранов.

## Уровень 0: контекст системы

```mermaid
flowchart LR
    U[Внешняя сущность<br/>Пользователь]
    HR[Внешняя сущность<br/>HR / корпоративный каталог]
    SMTP[Внешняя сущность<br/>SMTP]
    P((Портал управления<br/>доступами))
    SYS[Внешние системы<br/>CRM / Data Platform / Service Desk]

    U -->|заявки, решения, профиль| P
    P -->|статусы, уведомления, доступы| U
    HR -->|учётные записи, подразделение, email| P
    P -->|запросы на проверку| HR
    P -->|уведомления| SMTP
    SMTP -->|результат доставки| P
    P -->|команды выдачи/отзыва| SYS
    SYS -->|результат исполнения| P
```

### Границы контекста

Портал принимает действия пользователя и возвращает только данные, разрешённые
его ролью. HR-каталог является источником атрибутов пользователя, SMTP
доставляет подтверждения и уведомления, а целевые системы исполняют одобренные
назначения.

Пароли, секреты и биометрия не входят в поток портала. Пароль обрабатывает
Keycloak, а Face ID/отпечаток остаются внутри authenticator устройства.

## Уровень 1: декомпозиция

```mermaid
flowchart TB
    U[Пользователь]
    F1((1.0<br/>Web UI))
    F2((2.0<br/>OIDC Authentication))
    F3((3.0<br/>Request Management))
    F4((4.0<br/>Approval Policy))
    F5((5.0<br/>Provisioning))
    F6((6.0<br/>Audit & Notifications))

    K[(D1 Keycloak<br/>users, roles, groups)]
    R[(D2 Access DB<br/>requests, assignments)]
    A[(D3 Audit Store)]
    HR[HR / LDAP]
    SMTP[SMTP]
    T[Target Systems]

    U -->|credentials / actions| F1
    F1 -->|authorization request| F2
    F2 <-->|code, tokens, claims| K
    F2 -->|verified identity| F1
    F1 -->|create / view request| F3
    F3 <-->|request data| R
    F3 -->|pending request| F4
    F4 <-->|roles, scope, policy| K
    F4 <-->|decision| R
    F4 -->|decision event| F6
    F3 -->|request event| F6
    F4 -->|approved assignment| F5
    F5 <-->|provision / revoke| T
    F5 -->|execution result| R
    F6 -->|audit event| A
    F6 -->|email| SMTP
    HR -->|profile and employment status| F2
    F2 -->|email verification request| SMTP
```

## Основные хранилища данных

### D1 — Keycloak

Содержит:

- username и корпоративный email;
- `email_verified`;
- realm roles и группы;
- WebAuthn credentials;
- пользовательские сессии;
- ключи подписи JWT.

Keycloak не должен хранить заявки на доступ или историю решений портала.

### D2 — Access DB

Содержит:

- заявку и её версии;
- запрошенную систему и роль;
- обоснование и срок действия;
- инициатора и согласующих;
- решение и статус исполнения;
- активные назначения.

Связь с пользователем выполняется по стабильному `sub`, а не только по email.

### D3 — Audit Store

Содержит неизменяемые события:

- кто создал заявку;
- кто одобрил или отклонил;
- какие поля изменились;
- когда и с какого client/session выполнено действие;
- результат технического исполнения.

Токены и пароли в аудит не записываются.

## Классификация потоков

| Поток | Источник | Получатель | Данные | Защита |
|---|---|---|---|---|
| F01 | Пользователь | Web UI | форма заявки, решение | HTTPS, CSRF |
| F02 | Web UI | Keycloak | OIDC authorization request | HTTPS, PKCE |
| F03 | Keycloak | Web UI | authorization code, JWT | HTTPS, state, nonce |
| F04 | Web UI | Backend | Bearer access token | HTTPS, JWT validation |
| F05 | Backend | Access DB | заявки и назначения | private network, RBAC |
| F06 | Backend | Audit Store | audit events | append-only, access control |
| F07 | Backend | Target System | команда выдачи/отзыва | mTLS/service account |
| F08 | Keycloak | SMTP | verify/reset email | TLS, secret manager |
| F09 | HR | Keycloak/API | email, department, employment state | signed connector/API |

## Критические правила потоков

1. Frontend не может самостоятельно одобрить заявку или выдать доступ.
2. Backend повторно вычисляет права по JWT и серверной policy.
3. Email принимается из проверенного JWT/каталога; пользовательский текст формы
   не является источником идентичности.
4. `email_verified` проверяется до чувствительных операций.
5. Одобрение и исполнение — разные процессы с отдельной записью аудита.
6. Повторная доставка команды в целевую систему должна быть идемпотентной.
7. Отзыв доступа должен иметь приоритет над ранее выданным назначением.
8. Ошибки SMTP и целевых систем сохраняются как технические события и не
   превращаются в успешный статус заявки.

## DFD и локальный demo-контур

В локальной версии:

- основной frontend работает на `https://192.168.1.24/`;
- Access Portal запускается отдельно на `localhost:3100`;
- Keycloak доступен на `https://192.168.1.24/auth`;
- backend доступен через `/api` основного frontend;
- demo-данные access portal находятся в состоянии браузера.

Поэтому локальная demo-версия визуализирует потоки, но не заменяет D2/D3.
Для production mock-хранилище необходимо заменить реальными API и базой данных,
а все внешние потоки перевести на HTTPS и private network.

Связанные страницы: [[access-portal-architecture]], [[keycloak-corporate-email]],
[[keycloak-authorization-services]], [[keycloak-events-audit]],
[[keycloak-sessions-tokens-credentials]].
