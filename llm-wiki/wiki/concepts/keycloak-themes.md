---
title: Темы в Keycloak
date: 2026-12-01
tags: [keycloak, themes, ui, localization]
---

# Темы в Keycloak

**Theme** управляет внешним видом страниц, которые обслуживает сам Keycloak.
Это позволяет брендировать вход без передачи пароля frontend-приложению.

## Типы тем

- Login — вход, OTP, WebAuthn, reset password и required actions;
- Account — личный кабинет пользователя;
- Admin — Admin Console;
- Email — письма;
- Welcome — стартовая страница сервера.

## Структура

```text
themes/rolf/
└── login/
    ├── theme.properties
    ├── login.ftl
    └── resources/
        └── css/login.css
```

`theme.properties` задает parent, imports, styles и локали. FreeMarker templates
получают URL flow, realm settings, сообщения и поля формы от Keycloak.

## Безопасность

- Форма отправляется на `${url.loginAction}`.
- Нельзя отправлять credential во внешний frontend/API.
- Следует сохранять CSRF и flow-параметры, которые формирует Keycloak.
- Ошибки нужно выводить без отключения escaping.
- Внешние скрипты и ресурсы требуют осторожной CSP-настройки.

## В стенде

Realm `auth-sandbox` использует login theme `rolf`. Она повторяет экран РОЛЬФ,
но поля логина и пароля находятся на `localhost:8080` и обрабатываются
Keycloak. Тема смонтирована read-only через Docker Compose.

## Разработка

В production темы обычно упаковывают в provider JAR или образ Keycloak. При
разработке кэш тем можно отключить, но production должен использовать кэш.

**Документация:** [Developing themes](https://www.keycloak.org/ui-customization/themes)

