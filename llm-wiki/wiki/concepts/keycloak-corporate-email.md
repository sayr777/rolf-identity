---
title: Corporate Email in Keycloak
date: 2026-12-04
tags: [keycloak, users, email, identity]
---

# Корпоративный адрес электронной почты

Корпоративный email используется для уведомлений о заявках на доступ,
восстановления доступа, выбора корпоративного Identity Provider, отображения
владельца заявки и аудита.

В demo realm `auth-sandbox` используется тестовый домен `example.test`.
Реальные персональные адреса в демонстрационный стенд не добавляются.

## Контракт realm и пользователя

```json
{
  "loginWithEmailAllowed": true,
  "duplicateEmailsAllowed": false,
  "attributes": {
    "corporateEmailDomain": "example.test",
    "corporateEmailRequired": "true"
  }
}
```

Realm должен иметь `verifyEmail: true`. Для каждого пользователя задаются
`email` и `emailVerified`. В production подтверждение выполняется через SMTP и
required action `Verify email`, а не ручной установкой флага.

## OIDC и backend

Клиент запрашивает `scope=openid profile email`. Ожидаемые claims:

```json
{
  "email": "user@example.test",
  "email_verified": true
}
```

Backend читает email только из проверенного JWT, проверяет
`email_verified` и при необходимости контролирует домен. При неподтверждённом
адресе API возвращает `403 Corporate email is not verified`. Email не заменяет
стабильный `sub`: для связи записей используйте `sub`.

В портале пользователь видит свой email, согласующий — email инициатора заявки,
а администратор управляет политикой домена и аудитом. Email не должен попадать
в публичные URL или быть единственным идентификатором.

Связанные страницы: [[keycloak-users]], [[keycloak-client-scopes-mappers]],
[[keycloak-identity-providers-federation]], [[keycloak-events-audit]].
