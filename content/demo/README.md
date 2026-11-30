# Демо — архив

**72 первоначальных демонстрационных вопроса. В рабочий банк не входят.**

Оригинальный банк сохранён без изменения содержания и идентификаторов в [questions.ru.json](questions.ru.json). Сборщик читает карточки только из `content/questions/`; тексты демо-вопросов и ответов не попадают в новый Worker и новые тренировки. `manifest.json` содержит только прежние ID: сервер использует их для закрытия оставшихся активных демо-сессий, включая созданные старой версией во время обновления.

Завершённые тренировки сохраняют свои снимки вопросов. Миграция `0002_archive_demo_sessions.sql` завершает только оставшиеся активные сессии, содержащие прежние демо-ID: все уже выставленные оценки и ответы остаются в истории. Учётные записи и PIN не меняются.

Архив можно отдельно пересмотреть и адаптировать позже. Перед возвратом вопроса в основной банк проверь смысловые дубли и назначь ему свободный постоянный код по правилам [AUTHORING.md](../AUTHORING.md).

## Linux

- `linux-001` — Высокий load при свободном CPU
- `linux-002` — Место не освободилось после удаления лога
- `linux-003` — OOM при свободной памяти на хосте
- `linux-004` — Сервис стартует раньше нужного mount
- `linux-005` — Too many open files после изменения ulimit
- `linux-006` — Тысячи zombie-процессов
- `linux-007` — Атомарное обновление конфигурации
- `linux-008` — Права правильные, но SELinux запрещает доступ

## Kubernetes

- `kubernetes-001` — CrashLoopBackOff после релиза
- `kubernetes-002` — Pod Pending при низкой загрузке узлов
- `kubernetes-003` — Service не отвечает при работающих Pod
- `kubernetes-004` — Проверка БД в liveness вызывает каскадный сбой
- `kubernetes-005` — Drain блокируется PodDisruptionBudget
- `kubernetes-006` — Ошибки запросов во время rolling update
- `kubernetes-007` — PVC остаётся Pending
- `kubernetes-008` — Кто может прочитать Secret

## Terraform

- `terraform-001` — Заблокированный state
- `terraform-002` — Изменение инфраструктуры через консоль
- `terraform-003` — Переход с count на for_each
- `terraform-004` — Секрет с sensitive попал в state
- `terraform-005` — Слишком много depends_on
- `terraform-006` — Замена ресурса с данными
- `terraform-007` — Восстановление потерянного state
- `terraform-008` — Одинаковый код даёт разные планы

## Ansible

- `ansible-001` — Идемпотентность shell-задачи
- `ansible-002` — Конфиг обновлён, handler не запустился
- `ansible-003` — Rolling update группы серверов
- `ansible-004` — Можно ли доверять check mode
- `ansible-005` — Переменная подключения неожиданно переопределена
- `ansible-006` — Секреты Vault утекли в CI log
- `ansible-007` — Гонка при delegate_to
- `ansible-008` — Rollback через block и rescue

## AWS

- `aws-001` — Private subnet не выходит в интернет
- `aws-002` — Security group разрешает, соединение не работает
- `aws-003` — AccessDenied при наличии Allow
- `aws-004` — Удалён объект в versioned S3 bucket
- `aws-005` — Multi-AZ и read replica решают разные задачи
- `aws-006` — Credentials для приложения на EC2
- `aws-007` — Scale-in обрывает длительные задачи
- `aws-008` — Выбор стратегии disaster recovery

## Контейнеры

- `containers-001` — Секрет в Docker build
- `containers-002` — Обновление образа и cache
- `containers-003` — docker stop ждёт timeout и убивает процесс
- `containers-004` — Доступ к Docker socket из CI
- `containers-005` — CPU throttling при свободном хосте
- `containers-006` — Резервная копия контейнерной БД
- `containers-007` — Exec format error на ARM
- `containers-008` — Почему localhost не ведёт в соседний контейнер

## Сети

- `networking-001` — Где теряется время HTTP-запроса
- `networking-002` — TLS работает в браузере, но не в сервисе
- `networking-003` — DNS-запись создана, но остаётся NXDOMAIN
- `networking-004` — Маленькие пакеты проходят, большие зависают
- `networking-005` — TIME_WAIT и CLOSE_WAIT
- `networking-006` — Retries усилили отказ зависимости
- `networking-007` — 504 на долгом запросе через proxy
- `networking-008` — Переполнение conntrack

## CI/CD

- `cicd-001` — Один артефакт для staging и production
- `cicd-002` — OIDC вместо облачного ключа в CI
- `cicd-003` — Недоверенный текст внутри shell step
- `cicd-004` — Rollback приложения после миграции БД
- `cicd-005` — Два deploy одновременно
- `cicd-006` — Self-hosted runner для внешних PR
- `cicd-007` — Flaky test тормозит релизы
- `cicd-008` — Подпись, SBOM и provenance

## Наблюдаемость

- `observability-001` — SLI, SLO и error budget
- `observability-002` — Алерт по burn rate
- `observability-003` — Почему нельзя усреднять p95
- `observability-004` — Counter сбросился после restart
- `observability-005` — Взрыв cardinality после новой метрики
- `observability-006` — Зелёный dashboard при отсутствии данных
- `observability-007` — Разорванная трассировка запроса
- `observability-008` — Сотни алертов на один инцидент
