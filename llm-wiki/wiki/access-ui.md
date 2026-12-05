---
title: Интерфейсы и вход
date: 2026-12-05
tags: [portal, keycloak, access]
---

# Куда войти

На текущем компьютере объединённый экземпляр работает на [порту 9443](https://192.168.1.24:9443/): [управление доступами](https://192.168.1.24:9443/portal), [Account Console](https://192.168.1.24:9443/auth/realms/auth-sandbox/account), [Admin Console](https://192.168.1.24:9443/auth/admin/master/console/). Стандартный профиль ниже использует порт `443`.

| Интерфейс | Адрес основной установки | Кто входит |
|---|---|---|
| Приветствие | [Портал](https://192.168.1.24/) | `demo-user` / `demo-pass` |
| Управление доступами | [Заявки и согласование](https://192.168.1.24/portal) | Заявитель `demo-user`, согласующий `demo-manager`; начальный демопароль `demo-pass` |
| Профиль, устройства и FreeOTP+ | [Account Console](https://192.168.1.24/auth/realms/auth-sandbox/account) | Тот же аккаунт в `auth-sandbox` |
| Управление Keycloak | [Admin Console](https://192.168.1.24/auth/admin/master/console/) | Realm `master`; имя и начальный пароль — `KC_BOOTSTRAP_ADMIN_USERNAME` и `KC_BOOTSTRAP_ADMIN_PASSWORD` |
| Справка | [Wiki](https://192.168.1.24/wiki/) | Чтение без входа |

Адрес основного стенда задаёт `IDENTITY_ORIGIN`; при другом порте используйте тот же путь на своём origin. `scripts/init-env.py` создаёт отдельные случайные секреты новой установки. `GENERATE` в примере — маркер генератора. Изменение bootstrap-пароля не сбрасывает пароль существующей записи.

Во вкладке **Логин и пароль** пароль проверяет Keycloak. **Мобильный 2FA** использует TOTP после пароля, если устройство зарегистрировано. Вкладки **QR**, **Face ID**, **Отпечаток**, **NFC** демонстрируют сценарии устройств; они не устанавливают отдельную политику проверки. Условия и действия для каждого метода перечислены в корневом `README.md`. См. [[keycloak-authentication-flows]].

Автономный React-прототип `access-portal/` доступен на [localhost:3100](http://localhost:3100) после `pnpm dev` и хранит изменения в памяти. При раздельном запуске `sandbox/` адреса [статического клиента](http://localhost:3000) и [кабинета согласования](http://localhost:3001) относятся к `rolf-local`, а не к основному realm. Для автономного кабинета необходим OIDC-клиент `access-approval` с зарегистрированным callback и соответствующим секретом. См. [[entity-rolf-keycloak-realm]].
