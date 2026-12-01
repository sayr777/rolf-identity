---
title: Authentication flows и required actions в Keycloak
date: 2026-12-01
tags: [keycloak, authentication, flows, required-actions]
---

# Authentication flows и required actions

**Authentication flow** определяет последовательность и условия проверки
пользователя. Flow состоит из executions: authenticator-ов и вложенных subflow.

## Основные flows

- Browser — интерактивный вход;
- Registration — самостоятельная регистрация;
- Direct Grant — password grant, обычно отключается;
- Reset Credentials — восстановление доступа;
- First Broker Login — первый вход через внешний IdP;
- Client Authentication — аутентификация confidential client.

## Требования execution

| Requirement | Смысл |
|---|---|
| Required | Шаг должен завершиться успешно |
| Alternative | Достаточно одного подходящего alternative |
| Conditional | Subflow выполняется при условии |
| Disabled | Шаг отключен |

Неверное сочетание requirements может сделать flow недоступным или ослабить MFA.

## Required actions

Required action запускается после основной аутентификации, пока пользователь не
выполнит действие:

- Update Password;
- Configure OTP;
- Verify Email;
- Update Profile;
- WebAuthn Register;
- Terms and Conditions.

Действие можно назначить конкретному [[keycloak-users|пользователю]] или сделать
default action.

## MFA и WebAuthn

OTP, WebAuthn и recovery codes конфигурируются на стороне Keycloak. Браузерное
приложение не должно самостоятельно проверять пароль или TOTP. WebAuthn не
сообщает приложению, использовалось лицо, отпечаток или PIN.

## Практика

- Копировать встроенный flow перед изменением.
- Версионировать экспорт realm.
- Проверять вход, reset, broker login и service accounts отдельно.
- Оставлять Direct Access Grants выключенным для SPA.

**Документация:** [Configuring authentication](https://www.keycloak.org/docs/latest/server_admin/#configuring-authentication_server_administration_guide)

