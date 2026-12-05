---
title: Топики Kafka и уведомления
date: 2026-12-05
tags: [kafka, centrifugo, notifications]
---

# Как посмотреть топики

Из каталога работающего Compose-проекта:

```powershell
docker compose exec kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka:9092 --list
docker compose exec kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server kafka:9092 --describe --topic iam.authentication.v1
docker compose exec kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server kafka:9092 --topic iam.authentication.v1 --from-beginning --max-messages 3 --timeout-ms 10000
```

| Топик | Назначение |
|---|---|
| `iam.authentication.v1` | События пользователя Keycloak; успешный `LOGIN` создаёт личное уведомление |
| `iam.session.v1` | Выход из сессии и ошибки выхода |
| `iam.user-lifecycle.v1` | Административные изменения в realm |
| `iam.user-attributes.v1` | Обновление пользователя |
| `iam.work-schedule.v1` | Контракт для событий графика; источник в основном стенде не настроен |
| `iam.security-alerts.v1` | Контракт для предупреждений; источник в основном стенде не настроен |
| `__consumer_offsets` | Внутренний топик Kafka для позиций потребителей |

`kafka-init` создаёт шесть прикладных топиков. Служебный топик создаёт сам брокер.

## От события до браузера

`event-collector` читает журнал Keycloak с ролью `view-events`. `notification-worker` читает события входа из Kafka и записывает их в SQLite до подтверждения смещения. Повтор одного события не увеличивает счётчик. Для заявки получателя определяет группа в базе: заявка и уведомление записываются одной транзакцией. Отдельно фиксируется первое открытие портала за сессию.

После записи обработчик отправляет сигнал через внутренний HTTP API Centrifugo. Браузер подключается по `/connection/websocket` с короткоживущим токеном; личные каналы назначает API по проверенному JWT. При сигнале и переподключении UI перечитывает свой список и счётчик. В меню **Уведомления** можно выключить всплывающие сообщения или отметить прочитанные. Выключение подписки не удаляет поступившие заявки.

Для проверки откройте [[access-ui]] в двух профилях браузера: отправьте заявку как `demo-user`, оставив портал `demo-manager` открытым. У согласующего появится плашка и увеличится число непрочитанных.
