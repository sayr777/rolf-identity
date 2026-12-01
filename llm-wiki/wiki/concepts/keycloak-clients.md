---
title: Клиенты в Keycloak
date: 2026-12-01
tags: [keycloak, clients, oidc, saml]
---

# Клиенты в Keycloak

**Client** — приложение или сервис, который доверяет Keycloak как identity
provider. Клиент использует OpenID Connect или SAML.

## Типы по способности хранить секрет

| Тип | Пример | Настройка |
|---|---|---|
| Public | SPA, mobile app | Без client secret, PKCE обязателен |
| Confidential | Backend/server app | Client authentication и secret/private key |
| Bearer-only pattern | Resource server | Проверяет access token, не начинает browser login |

Современная конфигурация выражается через client authentication, capability
settings и разрешенные flows.

## Ключевые поля

- `clientId`;
- protocol;
- root/base URL;
- valid redirect URIs;
- web origins;
- Authorization Code, Device, Client Credentials и другие flows;
- client scopes и protocol mappers;
- client roles;
- session и token overrides.

## Redirect URI

Keycloak возвращает authorization code только на разрешенный URI. Широкие
wildcard-адреса увеличивают риск перехвата. Production должен использовать
HTTPS и точный список адресов.

## Public SPA

Для SPA:

- Authorization Code Flow;
- PKCE `S256`;
- без client secret;
- без implicit flow;
- без Direct Access Grants;
- access token передается backend API как Bearer token.

## В стенде

`web-client` — public OIDC client с PKCE. Redirect URI:
`http://localhost:3000/*`. [[keycloak-client-scopes-mappers|Mapper]] добавляет
groups claim, а backend проверяет `iss`, подпись, срок и `azp`.

**Документация:** [Managing OpenID Connect clients](https://www.keycloak.org/docs/latest/server_admin/#assembly-managing-clients_server_administration_guide)

