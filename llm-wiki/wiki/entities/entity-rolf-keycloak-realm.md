---
title: Keycloak realm АО «Рольф» — синтетический стенд
date: 2026-12-04
tags: [keycloak, rolf, crm, synthetic-data, realm]
---

# Keycloak realm АО «Рольф» — синтетический стенд

Это описание тестовых realm `rolf-*`. Все дополнительные учётные записи
синтетические, их email используют домен `example.test`.

## 0. Окружения и realm

Для каждого окружения используется отдельный Keycloak realm. Структура,
пользователи и операционные группы в окружениях одинаковы, но данные, сессии,
клиенты и настройки безопасности изолированы.

| Realm        | Назначение                        | Пользователи                     |
| ------------ | --------------------------------- | -------------------------------- |
| `rolf-local` | Локальная разработка              | Синтетические                    |
| `rolf-dev`   | Общая среда разработки            | Синтетические                    |
| `rolf-int`   | Интеграция SAP HR, CRM и Keycloak | Тестовые                         |
| `rolf-qa`    | QA и регрессионные проверки       | Тестовые                         |
| `rolf-uat`   | Приёмочное тестирование и обучение бизнеса | Подготовленные тестовые          |
| `rolf-stage` | Предпродакшен                     | Максимально близкие к production |
| `rolf-prod`  | Промышленная эксплуатация         | Реальные, защищённые             |

Основной портал использует `auth-sandbox`. Песочница импортирует только `rolf-local`; остальные строки таблицы — проектная схема окружений.

Между realm изолированы пользователи, клиенты, redirect URI, роли, группы,
сессии, MFA, события и audit log. Пользователь production не копируется в
тестовые окружения. В `rolf-local`, `rolf-dev`, `rolf-int`, `rolf-qa` и `rolf-uat`
используются только синтетические данные.

Конфигурация ролей, групп и клиентов переносится через версионируемые seed-файлы
или provisioning-скрипты. Credentials production между окружениями не
переносятся.

### Справочник ДЦ и брендов

Человеческие названия хранятся в справочнике CRM, а в JWT и интеграциях
используются стабильные коды:

| Код ДЦ | Наименование |
|---|---|
| `DC-001` | ДЦ Пулково |
| `DC-002` | ДЦ Вешки |
| `DC-003` | ДЦ Алтуфьево |

Доступные бренды:

```text
BMW
TOYOTA
KIA
LADA
MOSKVICH
```

Операционная группа содержит код ДЦ и список кодов брендов. Каталог групп,
версии групп и штатные назначения сотрудников ведёт SAP HR. Название ДЦ или
бренда не следует зашивать в имя группы: расшифровка выполняется по
корпоративному справочнику.

## 1. Файл импорта

```text
sandbox/keycloak/realm/auth-sandbox-realm.json
```

Realm импортируется контейнером Keycloak при запуске с параметром
`--import-realm`. При существующем persistent-состоянии повторный импорт
автоматически не заменяет уже созданные объекты.

## 2. Структура Keycloak

```text
rolf-local / rolf-dev / rolf-int / rolf-qa / rolf-uat / rolf-stage / rolf-prod
в"њв"Ђв"Ђ Realm roles
в"'   в"њв"Ђв"Ђ sandbox-admin
в"'   в"њв"Ђв"Ђ manager
в"'   в"њв"Ђв"Ђ analyst
в"'   в"њв"Ђв"Ђ operator
в"'   в"њв"Ђв"Ђ viewer
в"'   в"њв"Ђв"Ђ auditor
в"'   в"њв"Ђв"Ђ security_officer
в"'   в"њв"Ђв"Ђ assistant
в"'   в"њв"Ђв"Ђ document_manager
в"'   в""в"Ђв"Ђ crm.*
в"'
в"њв"Ђв"Ђ Groups
в"'   в"њв"Ђв"Ђ /teams/platform
в"'   в"њв"Ђв"Ђ /teams/data
в"'   в"њв"Ђв"Ђ /teams/operations
в"'   в"њв"Ђв"Ђ /external/demo
в"'   в""в"Ђв"Ђ /operational-groups
в"'       в"њв"Ђв"Ђ og-dc-001-01-01
в"'       в"њв"Ђв"Ђ og-dc-002-01-01
в"'       в"њв"Ђв"Ђ og-dc-001-02-01
в"'       в"њв"Ђв"Ђ og-dc-001-03-01
в"'       в"њв"Ђв"Ђ og-dc-002-04-01
в"'       в"њв"Ђв"Ђ og-dc-001-05-01
в"'       в"њв"Ђв"Ђ og-dc-003-06-01
в"'       в"њв"Ђв"Ђ og-dc-001-07-01
в"'       в"њв"Ђв"Ђ og-hq-000-08-01
в"'       в"њв"Ђв"Ђ og-dc-001-09-01
в"'       в"њв"Ђв"Ђ og-dc-002-10-01
в"'       в"њв"Ђв"Ђ og-dc-001-11-01
в"'       в"њв"Ђв"Ђ og-br-001-12-01
в"'       в""в"Ђв"Ђ og-hq-000-13-01
в"'
в"њв"Ђв"Ђ Client
в"'   в""в"Ђв"Ђ web-client
в"'       в"њв"Ђв"Ђ PKCE S256
в"'       в"њв"Ђв"Ђ group membership mapper
в"'       в""в"Ђв"Ђ HR/CRM attribute mappers
в"'
в""в"Ђв"Ђ Users
    ├── demo-* — существующие демонстрационные учётки
    └── synth-* — синтетические учётки модели РОЛЬФ
```

## 3. Операционная группа Keycloak

Операционные группы хранятся как Keycloak groups под
`/operational-groups`. Каждая группа содержит:

- `realmRoles` — функциональные обязанности CRM;
- `operational_group_code`;
- `dealer_center_code`;
- `organization_code`;
- `department_code`;
- `position_code`;
- `brand_codes`;
- `direction_code`;
- `application_types`.

Пример атрибутов группы:

```json
{
  "operational_group_code": ["OG-DC-001-01-01"],
  "dealer_center_code": ["DC-001"],
  "organization_code": ["ORG-ROLF"],
  "department_code": ["DEPT-NEW-SALES"],
  "position_code": ["POS-SALESMAN"],
  "brand_codes": ["BMW"],
  "direction_code": ["new_sales"],
  "application_types": ["crm-web", "crm-tablet"]
}
```

Группа уникальна для ДЦ и области деятельности. Назначение пользователя в группу
даёт ему роли группы и её область доступа. Постоянные и временные назначения
поступают из SAP HR/согласованного HR-процесса и должны иметь период действия.
Для backend рекомендуется проверять
связанный набор `ДЦ + roles + brands`, а не объединять все claims независимо.

## 4. Синтетические пользователи

Пароль всех `synth-*` учётных записей в локальном стенде:

```text
demo-pass
```

| Login                       | Табельный № | Назначение                       | ДЦ / группа                        | График         |
| --------------------------- | ----------: | -------------------------------- | ---------------------------------- | -------------- |
| `synth-sales-bmw`           |    SYN-1001 | Продавец новых автомобилей       | ДЦ Пулково / BMW                | 5/2            |
| `synth-sales-toyota`        |    SYN-1002 | Продавец новых автомобилей       | ДЦ Вешки / Toyota                    | 5/2            |
| `synth-used-sales`          |    SYN-1003 | Продажа поддержанных автомобилей | ДЦ Пулково / BMW, TOYOTA, KIA, LADA, MOSKVICH                    | 5/2            |
| `synth-buyout`              |    SYN-1004 | Выкуп автомобилей                | ДЦ Пулково / BMW, TOYOTA, KIA, LADA, MOSKVICH                    | 5/2            |
| `synth-finance`             |    SYN-1005 | Финансовые услуги                | ДЦ Вешки / ORG-ROLF-FINANCE          | 5/2            |
| `synth-warehouse-1`         |    SYN-1006 | Склад запчастей                  | ДЦ Пулково / BMW, TOYOTA, KIA, LADA, MOSKVICH                    | сменный        |
| `synth-warehouse-2`         |    SYN-1007 | Склад запчастей                  | ДЦ Пулково / BMW, TOYOTA, KIA, LADA, MOSKVICH                    | сменный        |
| `synth-mechanic-1`          |    SYN-1008 | Механик                          | ДЦ Вешки / BMW, TOYOTA, KIA, LADA, MOSKVICH                     | индивидуальный |
| `synth-mechanic-2`          |    SYN-1009 | Механик                          | ДЦ Вешки / BMW, TOYOTA, KIA, LADA, MOSKVICH                     | индивидуальный |
| `synth-pre-sale`            |    SYN-1010 | Предпродажная подготовка         | ДЦ Пулково / BMW, TOYOTA, KIA, LADA, MOSKVICH                    | 5/2            |
| `synth-contact-1`           |    SYN-1011 | Оператор контакт-центра          | ДЦ Пулково, ДЦ Вешки                    | смены          |
| `synth-contact-2`           |    SYN-1012 | Оператор контакт-центра          | ДЦ Пулково, ДЦ Вешки                    | смены          |
| `synth-security`            |    SYN-1013 | Служба безопасности              | весь CRM-контур                    | 24/7           |
| `synth-auditor`             |    SYN-1014 | Проверяющий                      | головная организация               | 5/2            |
| `synth-analyst`             |    SYN-1015 | Аналитик                         | головная организация               | 5/2            |
| `synth-assistant`           |    SYN-1016 | Ассистент                        | назначенный руководитель / ДЦ Пулково | 5/2            |
| `synth-document-manager`    |    SYN-1017 | Делопроизводитель                | головная организация               | 5/2            |
| `synth-dc-manager`          |    SYN-1018 | Руководитель ДЦ                  | ДЦ Пулково, несколько РіСЂСѓРїРї           | 5/2            |
| `synth-regional-manager`    |    SYN-1019 | Региональный руководитель        | несколько областей                 | 5/2            |
| `synth-multi-dc-specialist` |    SYN-1020 | Продавец нескольких ДЦ           | ДЦ Пулково Рё ДЦ Вешки                   | сменный        |
| `synth-parts-procurement`   |    SYN-1021 | Закупки запчастей                | ДЦ Пулково / BMW, TOYOTA, KIA, LADA, MOSKVICH                    | 5/2            |
| `synth-dc-documents`        |    SYN-1022 | Делопроизводитель ДЦ             | ДЦ Вешки / BMW, TOYOTA, KIA, LADA, MOSKVICH                     | 5/2            |
| `synth-security-guard`      |    SYN-1023 | Охрана ДЦ                        | ДЦ Пулково / BMW, TOYOTA, KIA, LADA, MOSKVICH                    | 1/3, 24 часа   |
| `synth-security-guard-2`    |    SYN-1024 | Охрана ДЦ                        | ДЦ Пулково / BMW, TOYOTA, KIA, LADA, MOSKVICH                    | 1/3, 24 часа   |
| `synth-branch-manager`      |    SYN-1025 | Руководитель филиала             | ДЦ Пулково Рё ДЦ Вешки                   | 5/2            |
| `synth-service-advisor`     |    SYN-1026 | Сервисный консультант            | ДЦ Вешки / BMW, TOYOTA, KIA, LADA, MOSKVICH                     | 2/2            |
| `synth-contact-night`       |    SYN-1027 | Оператор контакт-центра          | ДЦ Пулково, ДЦ Вешки                    | ночная смена   |
| `synth-hr-it`               |    SYN-1028 | HR/IT специалист                 | головная организация               | 5/2            |
| `synth-branch-analyst`      |    SYN-1029 | Аналитик филиала                 | филиал                             | 5/2            |
| `synth-shift-mechanic`      |    SYN-1030 | Сменный механик                  | ДЦ Вешки / BMW, TOYOTA, KIA, LADA, MOSKVICH                     | 2/2            |

Кроме них сохранены пять исходных учёток стенда:

```text
demo-user
demo-admin
demo-manager
demo-analyst
demo-operator
```

Итого в seed-файле:

```text
35 пользователей = 5 исходных demo + 30 синтетических
14 операционных групп
28 realm roles
```

## 5.1. Покрытие модели синтетическими данными

| Область                    | Покрытие                                                   |
| -------------------------- | ---------------------------------------------------------- |
| Продажа новых автомобилей  | ДЦ Пулково: BMW; ДЦ Вешки: Toyota                          |
| Поддержанные автомобили    | Продажа Рё выкуп РІ ДЦ Пулково                                  |
| Финансовые услуги          | ДЦ Вешки, отдельная организация ORG-ROLF-FINANCE             |
| Продажа Рё РїРѕРґР±РѕСЂ запчастей | ДЦ Пулково                                                    |
| Закупки запчастей          | ДЦ Пулково                                                    |
| Склад                      | ДЦ Пулково, планшет/РєРёРѕСЃРє/мобильный                           |
| Сервис Рё механики          | ДЦ Вешки, индивидуальный Рё сменный график                    |
| Предпродажная подготовка   | ДЦ Пулково                                                    |
| Контакт-центр              | Головная организация, несколько ДЦ, дневная и ночная смены |
| Делопроизводство           | Головная организация Рё ДЦ Вешки                              |
| Охрана                     | ДЦ Пулково, график 1/3 РїРѕ 24 часа                             |
| Проверяющие и аналитики    | Головная организация и филиал                              |
| Служба безопасности        | Контроль всего CRM-контура                                 |
| Ассистент                  | Делегированный доступ РІ ДЦ Пулково                            |
| Руководители               | ДЦ и филиал                                                |
| HR/IT                      | Головная организация                                       |
| Устройства                 | ПК, ноутбук, планшет, киоск, мобильный                     |
| Графики                    | 5/2, 1/3/24ч, 2/2, индивидуальный, ночные и контакт-центр  |

## 6. Атрибуты пользователя

В импортируемой учётке Keycloak хранятся только синтетические или кодовые
значения:

```json
{
  "personnel_number": ["SYN-1001"],
  "organization_code": ["ORG-ROLF"],
  "department_code": ["DEPT-NEW-SALES"],
  "position_code": ["POS-SALESMAN"],
  "brand_codes": ["BMW", "BMW"],
  "work_schedule_code": ["FIVE_TWO"],
  "application_types": ["crm-web", "crm-tablet"]
}
```

Прототип использует `firstName`, `lastName` и `email` только для удобства
административного просмотра Keycloak. Это синтетические данные, не эталон
будущего JWT-контракта.

## 7. Claims JWT

Client `web-client` настроен на выдачу:

- стандартных OIDC claims;
- `groups`;
- `realm_access.roles`;
- `personnel_number`;
- `organization_code`;
- `department_code`;
- `position_code`;
- `brand_codes`;
- `work_schedule_code`;
- `application_types`.

ФИО, телефон, email и биометрия не должны использоваться как claims CRM JWT.
Долгосрочно рекомендуется заменить передаваемые group paths на нормализованные
scoped grants:

```json
{
  "operational_group_code": "OG-DC-001-01-01",
  "dealer_center_code": "DC-001",
  "role_codes": ["crm.car.read", "crm.car.new.sell"],
  "brand_codes": ["BMW", "BMW"]
}
```

## 8. Важное ограничение импорта

JSON realm — демонстрационный seed. В реальной среде каталог операционных групп,
штатные и временные назначения поступают из SAP HR/HR-процесса через
provisioning-сервис. CRM может согласовать прикладные роли и проверить
совместимость со своими справочниками, но не является источником членства.
Нельзя редактировать учётки или группы вручную в Keycloak как основной способ
управления правами: Keycloak только хранит синхронизированную проекцию и
выпускает JWT.

## 9. TOTP для механиков

Для всех синтетических пользователей с кодом должности `POS-MECHANIC` включено
обязательное действие Keycloak:

```text
CONFIGURE_TOTP
```

Это пользователи:

```text
synth-mechanic-1
synth-mechanic-2
synth-shift-mechanic
```

Настройка выполнена во всех окружениях:

```text
rolf-local
rolf-dev
rolf-int
rolf-qa
rolf-uat
rolf-stage
rolf-prod
```

При следующем входе пароль пользователя (`demo-pass`) будет принят, после чего
Keycloak потребует настроить OTP. Пользователь должен открыть FreeOTP+,
отсканировать показанный Keycloak QR-код и ввести одноразовый код.

Секрет TOTP генерируется и хранится Keycloak после регистрации. Он не хранится в
seed-файле, wiki или JWT. До завершения регистрации пользователь будет видеть
требование настроить OTP.

## 10. Структура JWT для CRM

JWT выпускается Keycloak после успешной аутентификации. CRM не подписывает JWT
самостоятельно. Backend CRM обязан проверять подпись, `iss`, `aud`, срок
действия и область полномочий.

Пример минимального access token без персональных данных:

```json
{
  "iss": "http://localhost:8080/auth/realms/rolf-local",
  "sub": "kc-user-123",
  "preferred_username": "synth-mechanic-1",
  "aud": "crm-api",
  "iat": 1764566400,
  "exp": 1764567300,
  "jti": "token-uuid",
  "personnel_number": "SYN-1008",
  "organization_codes": ["ORG-ROLF"],
  "branch_codes": ["BRANCH-NORTH"],
  "department_codes": ["DEPT-SERVICE"],
  "position_codes": ["POS-MECHANIC"],
  "operational_group_codes": ["OG-DC-002-06-01"],
  "scoped_grants": [
    {
      "dealer_center_code": "DC-002",
      "role_codes": [
        "crm.service.order.read",
        "crm.service.order.update"
      ],
      "brand_codes": ["BMW, TOYOTA, KIA, LADA, MOSKVICH"],
      "direction_codes": ["service"]
    }
  ],
  "application_type": "crm-tablet",
  "allowed_application_types": ["crm-tablet", "crm-mobile"],
  "work_schedule_code": "SHIFT_CUSTOM",
  "schedule_active": true,
  "schedule_valid_until": "2026-02-01T20:00:00+03:00",
  "permissions_version": 42,
  "realm_access": {
    "roles": ["employee"]
  },
  "resource_access": {
    "crm-api": {
      "roles": [
        "crm.service.order.read",
        "crm.service.order.update"
      ]
    }
  }
}
```

### Таблица claims

| Claim                       | Тип           | Источник               | Назначение                               |
| --------------------------- | ------------- | ---------------------- | ---------------------------------------- |
| `iss`                       | string        | Keycloak               | Проверка issuer realm                    |
| `sub`                       | string        | Keycloak               | Технический неизменяемый ID пользователя |
| `aud`                       | string/array  | Keycloak               | Проверка получателя токена               |
| `iat`                       | number        | Keycloak               | Время выпуска токена                     |
| `exp`                       | number        | Keycloak               | Срок окончания действия токена           |
| `jti`                       | string        | Keycloak               | Уникальный ID токена и аудит             |
| `personnel_number`          | string        | SAP HR/CRM             | Связь с табельной записью без ФИО        |
| `organization_codes`        | array[string] | SAP HR                 | Коды организаций                         |
| `branch_codes`              | array[string] | SAP HR/CRM             | Коды филиалов                            |
| `department_codes`          | array[string] | SAP HR/CRM             | Коды отделов                             |
| `position_codes`            | array[string] | SAP HR                 | Коды должностей                          |
| `operational_group_codes`   | array[string] | CRM                    | Назначенные операционные группы          |
| `scoped_grants`             | array[object] | CRM                    | Связка ДЦ, ролей, брендов и направлений  |
| `dealer_center_code`        | string        | CRM                    | ДЦ конкретного grant                     |
| `role_codes`                | array[string] | CRM                    | Функциональные обязанности в grant       |
| `brand_codes`               | array[string] | SAP HR/CRM             | Бренды области доступа                   |
| `direction_codes`           | array[string] | CRM                    | Направления работы                       |
| `application_type`          | string        | Keycloak/client policy | Текущий тип приложения                   |
| `allowed_application_types` | array[string] | CRM                    | Разрешённые типы приложений              |
| `work_schedule_code`        | string        | SAP HR                 | Код графика работы                       |
| `schedule_active`           | boolean       | WFM/CRM                | Активна ли текущая смена                 |
| `schedule_valid_until`      | datetime      | WFM/CRM                | Окончание рабочего контекста             |
| `permissions_version`       | number        | CRM                    | Версия актуальных полномочий             |
| `realm_access.roles`        | object        | Keycloak               | Общесистемные роли realm                 |
| `resource_access`           | object        | Keycloak               | Роли конкретного CRM API                 |

### Правила проверки `scoped_grants`

Backend не должен объединять роли и бренды из разных grants. Операция разрешается
только при наличии одного grant, в котором одновременно выполняются условия:

```text
нужная роль
+ нужный ДЦ
+ нужный бренд
+ нужное направление
+ активное назначение
+ допустимый тип приложения
```

### Запрещённые данные

JWT не должен содержать:

```text
ФИО
телефон
email
фотографию
биометрические шаблоны
признак конкретного биометрического метода
паспортные и кадровые документы
пароли и секреты
полную историю назначений и графиков
```

ФИО или контакты выдаются отдельным защищённым API с соответствующим
permission. Access token содержит только технические идентификаторы и коды,
необходимые для авторизации.

## 11. Kafka и события безопасности

Рядом с Keycloak разворачивается Kafka. Для локального compose используются:

```text
kafka:9092       — адрес внутри Docker network
localhost:29092  — адрес для локальных внешних клиентов
```

Создаются следующие topics:

| Topic | События |
|---|---|
| `iam.authentication.v1` | успешная и неуспешная аутентификация, MFA |
| `iam.session.v1` | выход из сессии, отзыв и завершение сессии |
| `iam.user-lifecycle.v1` | активация, деактивация, блокировка пользователя |
| `iam.user-attributes.v1` | изменение кодов организации, отдела, должности, брендов |
| `iam.work-schedule.v1` | начало и окончание рабочего времени или смены |
| `iam.security-alerts.v1` | вход вне графика и критичные действия |

### События

Минимальный общий envelope:

```json
{
  "event_id": "evt-uuid",
  "event_type": "USER_AUTHENTICATED_OUTSIDE_WORK_SCHEDULE",
  "event_version": 1,
  "occurred_at": "2026-12-04T22:48:00+03:00",
  "source": "keycloak",
  "realm": "rolf-prod",
  "subject": "kc-user-123",
  "personnel_number": "SYN-1008",
  "client_id": "crm-tablet",
  "dealer_center_code": "DC-001",
  "application_type": "crm-tablet",
  "schedule_code": "FIVE_TWO",
  "schedule_active": false,
  "severity": "medium",
  "correlation_id": "request-uuid"
}
```

### Источники событий

```text
Keycloak Event Listener SPI
  в"њв"Ђв"Ђ authentication
  в"њв"Ђв"Ђ logout
  в"њв"Ђв"Ђ session events
  в""в"Ђв"Ђ user lifecycle and admin events

CRM / Authorization Service
  ├── изменение операционных групп
  ├── изменение атрибутов и ДЦ
  └── проверка доступа к критичной операции

SAP HR / WFM
  ├── начало рабочего времени
  └── окончание рабочего времени или смены
```

Kafka является транспортом и не принимает решение о доступе. Решение принимает
CRM Backend или Authorization Service. Keycloak начинает публиковать события
после установки Event Listener SPI или интеграционного сервиса.

### Уровни предупреждений

```text
medium   — единичная аутентификация вне графика
high     — повторные входы вне графика или изменение прав вне регламента
critical — вход вне графика плюс попытка критичной операции
```

События потребляются SIEM/SOC и службой безопасности. В Kafka не помещаются ФИО,
телефон, email, биометрия, пароль или другие избыточные персональные данные.

## 12. Локальные credentials

> Эти credentials предназначены только для синтетической локальной песочницы.
> Не использовать в `rolf-prod` и не переносить в production-документацию.

### Администратор Keycloak

```text
Realm: master
Login: admin
Password: значение KC_BOOTSTRAP_ADMIN_PASSWORD при создании базы
```

Административная консоль:

```text
http://localhost:8080/auth/admin/
```

### Демонстрационные пользователи

```text
Logins:
  demo-user
  demo-admin
  demo-manager
  demo-analyst
  demo-operator

Password:
  demo-pass
```

### Синтетические пользователи CRM

Для синтетических пользователей с парольной записью в seed начальный пароль:

```text
Password: demo-pass
```

Примеры:

```text
synth-sales-bmw
synth-finance
synth-mechanic-1
synth-mechanic-2
synth-shift-mechanic
synth-security-guard
synth-parts-procurement
synth-contact-night
```

У `synth-dc-manager`, `synth-regional-manager` и `synth-multi-dc-specialist` в seed нет пароля. Требование регистрации TOTP зависит от политики конкретного realm: импорт песочницы сам по себе не назначает механикам действие `CONFIGURE_TOTP`.

