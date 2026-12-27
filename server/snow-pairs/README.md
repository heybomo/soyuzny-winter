# Общий рейтинг «Снежных пар»

[Действующий API](https://soyuzny-pairs-scores.steelybookmark128.chatgpt.site/scores) обслуживает [игру](https://heybomo.github.io/soyuzny-winter/games/snow-triples/). Здесь находятся исходный код Worker и схема D1. GitHub Pages раздаёт их как файлы. Сервер работает отдельно.

## API

* [GET /scores?sort=d](https://soyuzny-pairs-scores.steelybookmark128.chatgpt.site/scores?sort=d) показывает лидеров по драникам, [GET /scores?sort=c](https://soyuzny-pairs-scores.steelybookmark128.chatgpt.site/scores?sort=c) по пирожным. В массиве `scores` до 50 разных ников. При равенстве выше игрок с большей суммой второй валюты, затем с меньшим числом ходов. Все поля строки `{name,d,c,moves}` берутся из лучшей для этой таблицы попытки.
* `POST /scores` принимает `application/json` до 32 КиБ с тремя полями. Укажите публичный ник `name` длиной 1–22 символа, созданный до раздачи `runId` из `crypto.randomUUID()` и массив `levels` из семи массивов ходов. Каждый ход — два разных индекса карточек от нуля `[i,j]`. Передайте и промахи. Максимум 500 ходов на поле и 2 000 за игру.
* Сервер пересчитывает награды, проверяет закрытие всех пар и возвращает `{score:{name,d,c,moves}}` с кодом 200. Повтор с тем же UUID, ником, наградами и числом ходов не создаёт дубликат. При конфликте этих значений ответ имеет код 409. История ходов в D1 не хранится.

## Запуск отдельной копии с D1

В отдельную папку скопируйте `worker.mjs` и `0000_scores.sql`. Войдите в свою учётную запись через `npx wrangler login` и создайте новую базу командой `npx wrangler d1 create snow-pairs`. В локальном файле `wrangler.toml` укажите полученный идентификатор. [Инструкция Cloudflare по D1](https://developers.cloudflare.com/d1/get-started/).

```toml
name = "snow-pairs-scores"
main = "worker.mjs"
compatibility_date = "2026-12-01"

[[d1_databases]]
binding = "DB"
database_name = "snow-pairs"
database_id = "<идентификатор новой базы>"
```

Для локальной проверки выполните

```sh
npx wrangler d1 execute snow-pairs --local --file=./0000_scores.sql
npx wrangler dev
```

Откройте `/scores` по адресу из терминала. Для публикации своей копии один раз примените схему к пустой базе с `--remote` вместо `--local`, затем выполните `npx wrangler deploy`. Укажите адрес нового API в игре. Для другого сайта измените `HOME` в своей копии Worker до публикации. От него зависят CORS и перенаправление на игру.

## Ограничения

Ники объединяются без учёта регистра и повторных пробелов. Авторизации нет, чужой ник можно повторить. Публичные правила раздачи позволяют автоматизировать ходы. В самом Worker нет лимита запросов на игрока. Для ценного розыгрыша потребуется дополнительная проверка участников и результатов.
