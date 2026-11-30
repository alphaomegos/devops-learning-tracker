# Перенос вопросов из PDF

**Дата: 30 ноября 2026.**

Получено 6 файлов; по SHA-256 это 4 уникальных документа, всего 75 страниц. В рабочем банке **171 карточек по 12 темам**. Первоначальные 72 демо-вопроса сохранены отдельно и не включены в эти числа.

## Исходные документы

| Документ | Страниц | Идентичная копия |
|---|---:|---|
| DevOps_Interview_30_Questions_RU_FIXED.pdf | 5 | — |
| База вопросов(1).pdf | 23 | База вопросов.pdf |
| БазаВопросовДевОпс.pdf | 29 | — |
| Вопросы_к_собеседованию_по_темам_1(1).pdf | 18 | Вопросы_к_собеседованию_по_темам_1.pdf |

Точные контрольные суммы и стабильные идентификаторы источников — в [sources.json](sources.json). Исходные PDF и их дословные извлечения в репозиторий не добавлялись. Происхождение каждой карточки указано в её `sourceRefs`.

## Правила переноса

- Вопросы с одинаковым проверяемым смыслом объединены; сохранены полезные условия, команды, примеры и ссылки всех вариантов.
- Составные вопросы разделены, если проверяют самостоятельные навыки: например, TCP handshake, HTTP keep-alive, DNS TTL и BGP получили отдельные карточки.
- Вложенная нумерация внутри ответов не создаёт фиктивные вопросы. Это касается, в частности, PostgreSQL в Kubernetes и описания Bash-аргументов.
- В повреждённом пункте Docker про ENTRYPOINT сохранено объяснение и восстановлен отдельный вопрос о bridge/host network.
- Вопросы распределены по проверяемому навыку: VM/контейнеры — виртуализация, Helm context — Kubernetes, мониторинг Linux/Kubernetes — наблюдаемость, public/private subnet — AWS.
- Самопрезентация, личные истории и незавершённые подсказки преобразованы в нейтральные вопросы и методику ответа. Чужие цифры достижений и утверждения о личном опыте не приписываются пользователю.
- Ответы отредактированы и сверены с указанной официальной документацией. Это подготовленный учебный банк, а не дословная копия PDF.

## Существенные уточнения в ответах

| Область | Что уточнено |
|---|---|
| Linux | Значение `$0`, ожидание фоновых процессов и их exit status, PID 1, ограничения уменьшения XFS, дисковые метрики, сборка SRPM и logrotate. |
| Сети | Проверка доставки UDP, TCP-канал управления iperf3, DNS-only/proxied, TLS до origin, keep-alive и HTTP/2/HTTP/3. |
| Kubernetes | ExternalName без proxy, границы RWO/RWOP, probes, владельцы Pod, Helm context, etcd и ограничения тестирования разных ОС в контейнерах. |
| Docker | HEALTHCHECK и политика перезапуска — отдельные механизмы; различия bridge/host, exec/shell form и multi-arch. |
| Terraform | Безопасная работа со state/locking, drift/import/moved/replace, актуальные варианты блокировки S3 backend и границы provisioners. |
| Ansible и CI/CD | Идемпотентность, секреты, профилирование задач, смысл include/import; имя `0_init.yml` не определяет содержимое playbook. |
| Наблюдаемость | Актуальный сбор логов через Alloy, выбор метрик/логов и границы инструментов, Alertmanager и корреляция данных. |

Точные команды, ограничения и первичные источники приведены в соответствующих карточках; ссылки доступны и в ответах тренажёра.

## Демо и история

[Архив «Демо»](demo/README.md) содержит исходный JSON без изменения байтов и старых ID. Сборка читает карточки только из `content/questions/`. Миграция и серверная проверка закрывают оставшиеся демо-сессии, сохраняя оценки и снимки в истории. Новые тренировки используют рабочий банк с постоянными кодами.

## Соответствие исходных пунктов карточкам

Таблицы ниже группируют ссылки из карточек и редакторский аудит. Один код у нескольких исходных пунктов показывает объединение повторов; несколько кодов у одного пункта — разбиение составного вопроса. Разные проверяемые навыки могут сохранять общий исходный контекст. Машиночитаемая версия — [import-map.json](import-map.json).

### DevOps_Interview_30_Questions_RU_FIXED.pdf

| Страница | Исходный пункт | Карточки |
|---|---|---|
| 1 | AWS 01 | [A1](questions/aws/A1.ru.md) |
| 1 | AWS 02 | [A2](questions/aws/A2.ru.md) |
| 1 | AWS 03 | [A3](questions/aws/A3.ru.md) |
| 1 | AWS 04 | [A4](questions/aws/A4.ru.md) |
| 1 | AWS 05 | [A5](questions/aws/A5.ru.md) |
| 2 | AWS 06 | [A6](questions/aws/A6.ru.md) |
| 2 | AWS 07 | [A7](questions/aws/A7.ru.md) |
| 2 | Kubernetes 08 | [K7](questions/kubernetes/K7.ru.md) |
| 2 | Kubernetes 09 | [K2](questions/kubernetes/K2.ru.md) |
| 2 | Kubernetes 10 | [K3](questions/kubernetes/K3.ru.md) |
| 2 | Kubernetes 11 | [K4](questions/kubernetes/K4.ru.md) |
| 2 | Kubernetes 12 | [K5](questions/kubernetes/K5.ru.md) |
| 3 | 19 | [C14](questions/cicd/C14.ru.md) |
| 3 | 20 | [C15](questions/cicd/C15.ru.md) |
| 3 | Kubernetes 13 | [K6](questions/kubernetes/K6.ru.md) |
| 3 | Kubernetes 14 | [K8](questions/kubernetes/K8.ru.md) |
| 3 | Kubernetes 15 | [K9](questions/kubernetes/K9.ru.md) |
| 3 | Kubernetes 16 | [K11](questions/kubernetes/K11.ru.md) |
| 3 | Kubernetes 17 | [K12](questions/kubernetes/K12.ru.md) |
| 3 | Kubernetes 18 | [K13](questions/kubernetes/K13.ru.md) |
| 4 | 21 | [T16](questions/terraform/T16.ru.md) |
| 4 | 22 | [T18](questions/terraform/T18.ru.md) |
| 4 | 23 | [T10](questions/terraform/T10.ru.md) |
| 4 | 24 | [T17](questions/terraform/T17.ru.md) |
| 4 | 25 | [T17](questions/terraform/T17.ru.md) |
| 4 | 26 | [T11](questions/terraform/T11.ru.md) |
| 4 | 27 | [T19](questions/terraform/T19.ru.md) |
| 5 | 28 | [C16](questions/cicd/C16.ru.md) |
| 5 | 30 | [T20](questions/terraform/T20.ru.md) |
| 5 | Flux, Docker и рефакторинг 29 | [D12](questions/containers/D12.ru.md) |

### База вопросов(1).pdf

| Страница | Исходный пункт | Карточки |
|---|---|---|
| 1 | Пролог: Ansible и 0_init.yml | [AN13](questions/ansible/AN13.ru.md) |
| 1 | Пролог: Bash/BATS-тесты | [C2](questions/cicd/C2.ru.md) |
| 1 | Пролог: Docker/Podman и образы для CI | [D5](questions/containers/D5.ru.md) |
| 1 | Пролог: Jenkins/Gerrit и stages | [C1](questions/cicd/C1.ru.md) |
| 1 | Пролог: Kubernetes на VM для тестирования пакетов | [K29](questions/kubernetes/K29.ru.md) |
| 1 | Пролог: PostgreSQL (продолжение на p2) | [DB2](questions/databases/DB2.ru.md) |
| 1 | Пролог: «Рассказ о себе, практический опыт» | [P1](questions/practice/P1.ru.md) |
| 1 | Пролог: Задачи Kubernetes и тестирование пакетов | [K28](questions/kubernetes/K28.ru.md) |
| 1 | Пролог: пакетирование и воспроизводимость | [C4](questions/cicd/C4.ru.md) |
| 2 | Linux 1 | [L3](questions/linux/L3.ru.md) |
| 2 | Пролог: Kafka | [DB5](questions/databases/DB5.ru.md) |
| 2 | Пролог: MongoDB | [DB4](questions/databases/DB4.ru.md) |
| 2 | Пролог: Redis | [DB3](questions/databases/DB3.ru.md) |
| 2 | Пролог: «Какие результаты» | [P1](questions/practice/P1.ru.md) |
| 2 | Пролог: Внедрял ли я GitOps? | [C14](questions/cicd/C14.ru.md) |
| 2 | Пролог: Понимаю ли я DevSecOps? | [C17](questions/cicd/C17.ru.md) |
| 3 | Linux 2 | [L4](questions/linux/L4.ru.md) |
| 3 | Linux 3 | [L7](questions/linux/L7.ru.md) |
| 3 | Linux 4 | [L8](questions/linux/L8.ru.md) |
| 3 | Linux 5 | [L9](questions/linux/L9.ru.md) |
| 3 | Linux 6 | [L10](questions/linux/L10.ru.md) |
| 3 | Linux 7 | [L11](questions/linux/L11.ru.md) |
| 3 | Linux 8 | [L12](questions/linux/L12.ru.md) |
| 3 | Linux 9 | [L13](questions/linux/L13.ru.md) |
| 4 | Linux 10 | [V1](questions/virtualization/V1.ru.md) |
| 4 | Linux 11 | [L14](questions/linux/L14.ru.md) |
| 4 | Linux 12 | [L15](questions/linux/L15.ru.md) |
| 4 | Linux 13 | [L16](questions/linux/L16.ru.md) |
| 4 | Linux 14 | [N1](questions/networking/N1.ru.md) |
| 4 | Linux 15 | [N2](questions/networking/N2.ru.md) |
| 4 | Linux 16 | [L18](questions/linux/L18.ru.md) |
| 4 | Linux 17 | [L19](questions/linux/L19.ru.md) |
| 5 | Linux 18 | [O1](questions/observability/O1.ru.md) |
| 5 | Linux 19 | [O2](questions/observability/O2.ru.md) |
| 5 | Linux 20 | [L20](questions/linux/L20.ru.md) |
| 5 | Linux 21 | [L21](questions/linux/L21.ru.md) |
| 6 | Linux 22 | [L22](questions/linux/L22.ru.md) |
| 6 | Linux 23 | [L23](questions/linux/L23.ru.md) |
| 6 | Linux 24 | [L24](questions/linux/L24.ru.md) |
| 7 | Linux 25 | [L25](questions/linux/L25.ru.md) |
| 7 | Linux 26 | [L26](questions/linux/L26.ru.md) |
| 7 | Linux 27 | [L27](questions/linux/L27.ru.md) |
| 7 | Linux 28 | [L28](questions/linux/L28.ru.md) |
| 9 | Тесты и пайплайны 1 | [C2](questions/cicd/C2.ru.md) |
| 9 | Тесты и пайплайны 2 | [C3](questions/cicd/C3.ru.md) |
| 9 | Тесты и пайплайны 3 | [C4](questions/cicd/C4.ru.md) |
| 9 | Тесты и пайплайны 4 | [C5](questions/cicd/C5.ru.md) |
| 9 | Тесты и пайплайны 5 | [C6](questions/cicd/C6.ru.md) |
| 10 | Тесты и пайплайны 10 | [C9](questions/cicd/C9.ru.md) |
| 10 | Тесты и пайплайны 11 | [C10](questions/cicd/C10.ru.md) |
| 10 | Тесты и пайплайны 12 | [C11](questions/cicd/C11.ru.md) |
| 10 | Тесты и пайплайны 13 | [C12](questions/cicd/C12.ru.md) |
| 10 | Тесты и пайплайны 14 | [C1](questions/cicd/C1.ru.md) |
| 10 | Тесты и пайплайны 6 | [C7](questions/cicd/C7.ru.md) |
| 10 | Тесты и пайплайны 7 | [C7](questions/cicd/C7.ru.md) |
| 10 | Тесты и пайплайны 8 | [C5](questions/cicd/C5.ru.md) |
| 10 | Тесты и пайплайны 9 | [C8](questions/cicd/C8.ru.md) |
| 11 | Сети 1 | [N4](questions/networking/N4.ru.md) |
| 11 | Сети 2 | [N5](questions/networking/N5.ru.md) |
| 12 | Сети 3 | [A8](questions/aws/A8.ru.md) |
| 12 | Сети 4 | [N6](questions/networking/N6.ru.md) |
| 12 | Сети 5 | [N7](questions/networking/N7.ru.md) |
| 12 | Сети 6 | [N8](questions/networking/N8.ru.md) |
| 13 | Kubernetes 1 | [K1](questions/kubernetes/K1.ru.md) |
| 13, 14 | Kubernetes 2 | [K11](questions/kubernetes/K11.ru.md), [K12](questions/kubernetes/K12.ru.md) |
| 14 | Kubernetes 3 | [K18](questions/kubernetes/K18.ru.md) |
| 14 | Kubernetes 4 | [K17](questions/kubernetes/K17.ru.md) |
| 14 | Kubernetes 5 | [K19](questions/kubernetes/K19.ru.md) |
| 14 | Kubernetes 6 | [K20](questions/kubernetes/K20.ru.md) |
| 14 | Kubernetes 7 | [O3](questions/observability/O3.ru.md) |
| 15 | Kubernetes 10 | [K22](questions/kubernetes/K22.ru.md) |
| 15 | Kubernetes 11 | [K8](questions/kubernetes/K8.ru.md) |
| 15 | Kubernetes 12 | [K25](questions/kubernetes/K25.ru.md) |
| 15 | Kubernetes 13 | [O3](questions/observability/O3.ru.md) |
| 15 | Kubernetes 14 | [K10](questions/kubernetes/K10.ru.md) |
| 15 | Kubernetes 15 — диагностика | [K26](questions/kubernetes/K26.ru.md), [K9](questions/kubernetes/K9.ru.md) |
| 15 | Kubernetes 16 | [D11](questions/containers/D11.ru.md) |
| 15 | Kubernetes 8 | [D1](questions/containers/D1.ru.md) |
| 15 | Kubernetes 9 | [A1](questions/aws/A1.ru.md) |
| 17 | Docker 1 | [V1](questions/virtualization/V1.ru.md) |
| 17 | Docker 2 | [D10](questions/containers/D10.ru.md) |
| 18 | Ansible 1 | [AN2](questions/ansible/AN2.ru.md) |
| 18 | Ansible 2 | [K18](questions/kubernetes/K18.ru.md) |
| 18 | Ansible 3 | [AN3](questions/ansible/AN3.ru.md) |
| 18 | Ansible 4 | [AN5](questions/ansible/AN5.ru.md) |
| 18 | Ansible 5 | [AN2](questions/ansible/AN2.ru.md) |
| 18 | Ansible 6 | [AN7](questions/ansible/AN7.ru.md) |
| 18 | Ansible 7 | [AN7](questions/ansible/AN7.ru.md) |
| 18 | Ansible 8 | [AN4](questions/ansible/AN4.ru.md) |
| 18 | Ansible 9 | [AN8](questions/ansible/AN8.ru.md) |
| 19 | Ansible 10 | [AN8](questions/ansible/AN8.ru.md) |
| 19 | Ansible 11 | [AN9](questions/ansible/AN9.ru.md) |
| 19 | Ansible 12 | [AN10](questions/ansible/AN10.ru.md) |
| 19 | Ansible 13 | [AN11](questions/ansible/AN11.ru.md) |
| 19 | Ansible 14 | [AN12](questions/ansible/AN12.ru.md) |
| 20 | Terraform 1 | [T3](questions/terraform/T3.ru.md) |
| 20 | Terraform 10 | [T13](questions/terraform/T13.ru.md) |
| 20 | Terraform 11 | [T14](questions/terraform/T14.ru.md) |
| 20 | Terraform 2 | [T5](questions/terraform/T5.ru.md) |
| 20 | Terraform 3 | [T6](questions/terraform/T6.ru.md) |
| 20 | Terraform 4 | [T7](questions/terraform/T7.ru.md) |
| 20 | Terraform 5 | [T8](questions/terraform/T8.ru.md) |
| 20 | Terraform 6 | [T9](questions/terraform/T9.ru.md) |
| 20 | Terraform 7 | [T10](questions/terraform/T10.ru.md) |
| 20 | Terraform 8 | [T11](questions/terraform/T11.ru.md) |
| 20 | Terraform 9 | [T12](questions/terraform/T12.ru.md) |
| 21 | Terraform 12 | [T10](questions/terraform/T10.ru.md) |
| 21 | Terraform 13 | [T15](questions/terraform/T15.ru.md) |
| 21, 22 | Terraform 14 | [T17](questions/terraform/T17.ru.md) |
| 22 | Terraform 15 | [T6](questions/terraform/T6.ru.md) |
| 22 | Terraform 16 | [T5](questions/terraform/T5.ru.md) |
| 23 | Observability 1 | [O5](questions/observability/O5.ru.md) |
| 23 | Observability 2 | [O6](questions/observability/O6.ru.md) |
| 23 | Observability 3 | [O7](questions/observability/O7.ru.md) |
| 23 | Observability 4 | [O8](questions/observability/O8.ru.md) |

### БазаВопросовДевОпс.pdf

| Страница | Исходный пункт | Карточки |
|---|---|---|
| 1 | Linux 1 | [L1](questions/linux/L1.ru.md) |
| 1 | Linux 2 | [L2](questions/linux/L2.ru.md) |
| 1 | Linux 3 | [L3](questions/linux/L3.ru.md) |
| 1 | Linux 4 | [L4](questions/linux/L4.ru.md) |
| 2 | Linux 5 | [L5](questions/linux/L5.ru.md) |
| 2 | Linux 6 | [L6](questions/linux/L6.ru.md) |
| 2 | Linux 7 | [L7](questions/linux/L7.ru.md) |
| 2 | Linux 8 | [L8](questions/linux/L8.ru.md) |
| 2 | Linux 9 | [L9](questions/linux/L9.ru.md) |
| 3 | Linux 10 | [L10](questions/linux/L10.ru.md) |
| 3 | Linux 11 | [L11](questions/linux/L11.ru.md) |
| 3 | Linux 12 | [L12](questions/linux/L12.ru.md) |
| 3 | Linux 13 | [L13](questions/linux/L13.ru.md) |
| 3 | Linux 14 | [V1](questions/virtualization/V1.ru.md) |
| 3 | Linux 15 | [L14](questions/linux/L14.ru.md) |
| 3 | Linux 16 | [L15](questions/linux/L15.ru.md) |
| 3 | Linux 17 | [L16](questions/linux/L16.ru.md) |
| 4 | Linux 18 | [L17](questions/linux/L17.ru.md) |
| 4 | Linux 19 | [N1](questions/networking/N1.ru.md) |
| 4 | Linux 20 | [N2](questions/networking/N2.ru.md) |
| 4 | Linux 21 | [L18](questions/linux/L18.ru.md) |
| 4 | Linux 22 | [L19](questions/linux/L19.ru.md) |
| 4 | Linux 23 | [O1](questions/observability/O1.ru.md) |
| 4 | Linux 24 | [O2](questions/observability/O2.ru.md) |
| 5 | Linux 25 | [L20](questions/linux/L20.ru.md) |
| 5 | Linux 26 | [L21](questions/linux/L21.ru.md) |
| 6 | Linux 27 | [L22](questions/linux/L22.ru.md) |
| 6 | Linux 28 | [L23](questions/linux/L23.ru.md) |
| 6 | Linux 29 | [L24](questions/linux/L24.ru.md) |
| 6 | Linux 30 | [L25](questions/linux/L25.ru.md) |
| 7 | Linux 31 | [L26](questions/linux/L26.ru.md) |
| 7 | Linux 32 | [L27](questions/linux/L27.ru.md) |
| 7 | Linux 33 | [L28](questions/linux/L28.ru.md) |
| 8 | Тесты и пайплайны 1 | [C2](questions/cicd/C2.ru.md) |
| 8 | Тесты и пайплайны 2 | [C3](questions/cicd/C3.ru.md) |
| 8 | Тесты и пайплайны 3 | [C4](questions/cicd/C4.ru.md) |
| 8 | Тесты и пайплайны 4 | [C5](questions/cicd/C5.ru.md) |
| 8 | Тесты и пайплайны 5 | [C6](questions/cicd/C6.ru.md) |
| 9 | Тесты и пайплайны 10 | [C9](questions/cicd/C9.ru.md) |
| 9 | Тесты и пайплайны 11 | [C10](questions/cicd/C10.ru.md) |
| 9 | Тесты и пайплайны 12 | [C11](questions/cicd/C11.ru.md) |
| 9 | Тесты и пайплайны 13 | [C12](questions/cicd/C12.ru.md) |
| 9 | Тесты и пайплайны 14 | [C1](questions/cicd/C1.ru.md) |
| 9 | Тесты и пайплайны 6 | [C7](questions/cicd/C7.ru.md) |
| 9 | Тесты и пайплайны 7 | [C7](questions/cicd/C7.ru.md) |
| 9 | Тесты и пайплайны 8 | [C5](questions/cicd/C5.ru.md) |
| 9 | Тесты и пайплайны 9 | [C8](questions/cicd/C8.ru.md) |
| 10 | Сети 1 | [N3](questions/networking/N3.ru.md) |
| 10 | Сети 2 | [N4](questions/networking/N4.ru.md) |
| 11 | Сети 3 | [N5](questions/networking/N5.ru.md) |
| 11 | Сети 4 | [A8](questions/aws/A8.ru.md) |
| 11 | Сети 5 | [N6](questions/networking/N6.ru.md) |
| 11 | Сети 6 | [N7](questions/networking/N7.ru.md) |
| 11 | Сети 7 | [P4](questions/practice/P4.ru.md) |
| 12 | Сети 8 | [N8](questions/networking/N8.ru.md) |
| 13 | Kubernetes 1 | [K1](questions/kubernetes/K1.ru.md) |
| 13 | Kubernetes 2 | [K11](questions/kubernetes/K11.ru.md) |
| 13 | Kubernetes 3 | [N9](questions/networking/N9.ru.md) |
| 14 | Kubernetes 10 | [K24](questions/kubernetes/K24.ru.md) |
| 14, 15 | Kubernetes 11 | [K11](questions/kubernetes/K11.ru.md), [K12](questions/kubernetes/K12.ru.md) |
| 14 | Kubernetes 4 | [K25](questions/kubernetes/K25.ru.md) |
| 14 | Kubernetes 5 | [K24](questions/kubernetes/K24.ru.md) |
| 14 | Kubernetes 6–10 — пункты ответа к 5 | [K24](questions/kubernetes/K24.ru.md) |
| 14 | Kubernetes 7 | [K24](questions/kubernetes/K24.ru.md) |
| 14 | Kubernetes 8 | [K24](questions/kubernetes/K24.ru.md) |
| 14 | Kubernetes 9 | [K24](questions/kubernetes/K24.ru.md) |
| 15 | Kubernetes 12 | [K14](questions/kubernetes/K14.ru.md) |
| 15 | Kubernetes 13 | [K15](questions/kubernetes/K15.ru.md) |
| 15 | Kubernetes 14 | [K15](questions/kubernetes/K15.ru.md) |
| 15 | Kubernetes 15 | [K18](questions/kubernetes/K18.ru.md) |
| 15 | Kubernetes 16 | [K16](questions/kubernetes/K16.ru.md) |
| 16 | Kubernetes 17 | [K17](questions/kubernetes/K17.ru.md) |
| 16 | Kubernetes 18 | [K19](questions/kubernetes/K19.ru.md) |
| 16 | Kubernetes 19 | [K20](questions/kubernetes/K20.ru.md) |
| 16 | Kubernetes 20 | [K21](questions/kubernetes/K21.ru.md) |
| 16 | Kubernetes 21 | [O3](questions/observability/O3.ru.md) |
| 16 | Kubernetes 22 | [D1](questions/containers/D1.ru.md) |
| 16 | Kubernetes 23 | [K24](questions/kubernetes/K24.ru.md) |
| 17 | Kubernetes 27 | [A1](questions/aws/A1.ru.md) |
| 17 | Kubernetes 28 | [K22](questions/kubernetes/K22.ru.md) |
| 17 | Kubernetes 29 | [K23](questions/kubernetes/K23.ru.md) |
| 17 | Kubernetes 30 | [K8](questions/kubernetes/K8.ru.md) |
| 17 | Kubernetes 31 | [K25](questions/kubernetes/K25.ru.md) |
| 17 | Kubernetes 32 | [O3](questions/observability/O3.ru.md) |
| 17 | Kubernetes 33 | [K10](questions/kubernetes/K10.ru.md) |
| 17 | Kubernetes 34 — диагностика | [K26](questions/kubernetes/K26.ru.md), [K9](questions/kubernetes/K9.ru.md) |
| 17 | Kubernetes 35 | [D11](questions/containers/D11.ru.md) |
| 19 | Docker 1 | [D2](questions/containers/D2.ru.md) |
| 19 | Docker 2 | [D4](questions/containers/D4.ru.md) |
| 19 | Docker 3 | [D5](questions/containers/D5.ru.md) |
| 20 | Docker 10 | [D10](questions/containers/D10.ru.md) |
| 20 | Docker 4 | [V1](questions/virtualization/V1.ru.md) |
| 20 | Docker 5 | [D7](questions/containers/D7.ru.md) |
| 20 | Docker 6 | [D8](questions/containers/D8.ru.md) |
| 20 | Docker 7 — bridge vs host | [D3](questions/containers/D3.ru.md), [D7](questions/containers/D7.ru.md) |
| 20 | Docker 8 | [D6](questions/containers/D6.ru.md) |
| 20 | Docker 9 | [D9](questions/containers/D9.ru.md) |
| 22 | Ansible 1 | [AN1](questions/ansible/AN1.ru.md) |
| 22 | Ansible 2 | [AN2](questions/ansible/AN2.ru.md) |
| 22 | Ansible 3 | [K18](questions/kubernetes/K18.ru.md) |
| 22 | Ansible 4 | [AN3](questions/ansible/AN3.ru.md) |
| 22 | Ansible 5 | [AN4](questions/ansible/AN4.ru.md) |
| 22 | Ansible 6 | [AN5](questions/ansible/AN5.ru.md) |
| 22 | Ansible 7 | [K20](questions/kubernetes/K20.ru.md) |
| 23 | Ansible 10 | [AN7](questions/ansible/AN7.ru.md) |
| 23 | Ansible 11 | [AN7](questions/ansible/AN7.ru.md) |
| 23 | Ansible 12 | [AN4](questions/ansible/AN4.ru.md) |
| 23 | Ansible 13 | [AN8](questions/ansible/AN8.ru.md) |
| 23 | Ansible 14 | [AN8](questions/ansible/AN8.ru.md) |
| 23 | Ansible 15 | [AN9](questions/ansible/AN9.ru.md) |
| 23 | Ansible 16 | [AN10](questions/ansible/AN10.ru.md) |
| 23 | Ansible 8 | [AN2](questions/ansible/AN2.ru.md) |
| 23 | Ansible 9 | [AN6](questions/ansible/AN6.ru.md) |
| 24 | Ansible 17 | [AN11](questions/ansible/AN11.ru.md) |
| 24 | Ansible 18 | [AN12](questions/ansible/AN12.ru.md) |
| 25 | Terraform 1 | [T3](questions/terraform/T3.ru.md) |
| 25 | Terraform 2 | [T4](questions/terraform/T4.ru.md) |
| 25 | Terraform 3 | [T5](questions/terraform/T5.ru.md) |
| 25 | Terraform 4 | [T6](questions/terraform/T6.ru.md) |
| 25 | Terraform 5 | [T7](questions/terraform/T7.ru.md) |
| 25 | Terraform 6 | [T7](questions/terraform/T7.ru.md) |
| 25 | Terraform 7 | [T8](questions/terraform/T8.ru.md) |
| 25 | Terraform 8 | [T9](questions/terraform/T9.ru.md) |
| 26 | Terraform 10 | [T11](questions/terraform/T11.ru.md) |
| 26 | Terraform 11 | [T12](questions/terraform/T12.ru.md) |
| 26 | Terraform 12 | [T13](questions/terraform/T13.ru.md) |
| 26 | Terraform 13 | [T14](questions/terraform/T14.ru.md) |
| 26 | Terraform 14 | [T10](questions/terraform/T10.ru.md) |
| 26 | Terraform 15 | [T15](questions/terraform/T15.ru.md) |
| 26 | Terraform 9 | [T10](questions/terraform/T10.ru.md) |
| 27 | Terraform 16 | [T17](questions/terraform/T17.ru.md) |
| 27 | Terraform 17 | [T6](questions/terraform/T6.ru.md) |
| 27 | Terraform 18 | [T5](questions/terraform/T5.ru.md) |
| 28 | Terraform 19 | [T5](questions/terraform/T5.ru.md) |
| 29 | Observability 1 | [O4](questions/observability/O4.ru.md) |
| 29 | Observability 2 | [O5](questions/observability/O5.ru.md) |
| 29 | Observability 3 | [O6](questions/observability/O6.ru.md) |
| 29 | Observability 4 | [O7](questions/observability/O7.ru.md) |
| 29 | Observability 5 | [O8](questions/observability/O8.ru.md) |

### Вопросы_к_собеседованию_по_темам_1(1).pdf

| Страница | Исходный пункт | Карточки |
|---|---|---|
| 2 | Linux 1 | [V2](questions/virtualization/V2.ru.md) |
| 2 | Linux 2 | [L4](questions/linux/L4.ru.md) |
| 2 | Linux 3 | [K28](questions/kubernetes/K28.ru.md) |
| 2 | Linux 4 | [L29](questions/linux/L29.ru.md) |
| 3 | Networking & DNS 10 | [V6](questions/virtualization/V6.ru.md) |
| 3 | Networking & DNS 11 | [N14](questions/networking/N14.ru.md), [N15](questions/networking/N15.ru.md), [N16](questions/networking/N16.ru.md), [N17](questions/networking/N17.ru.md) |
| 3 | Networking & DNS 5 | [N7](questions/networking/N7.ru.md) |
| 3 | Networking & DNS 6 (9.2) | [N10](questions/networking/N10.ru.md) |
| 3 | Networking & DNS 7 (9.3) | [N11](questions/networking/N11.ru.md) |
| 3 | Networking & DNS 8 (9.4) | [N12](questions/networking/N12.ru.md) |
| 3 | Networking & DNS 9 (9.5) | [N13](questions/networking/N13.ru.md) |
| 4 | 12 | [C1](questions/cicd/C1.ru.md), [C13](questions/cicd/C13.ru.md) |
| 4 | 13 | [C1](questions/cicd/C1.ru.md) |
| 4 | 14 | [C13](questions/cicd/C13.ru.md) |
| 4 | 15 | [C11](questions/cicd/C11.ru.md) |
| 4 | 16 | [C1](questions/cicd/C1.ru.md), [C11](questions/cicd/C11.ru.md) |
| 5 | 18 | [AN13](questions/ansible/AN13.ru.md) |
| 5 | 19 | [AN13](questions/ansible/AN13.ru.md) |
| 5 | 20 | [AN13](questions/ansible/AN13.ru.md) |
| 5 | 21 | [AN5](questions/ansible/AN5.ru.md) |
| 5 | 22 | [AN3](questions/ansible/AN3.ru.md) |
| 5 | 23 | [AN2](questions/ansible/AN2.ru.md) |
| 5 | 24 | [AN8](questions/ansible/AN8.ru.md) |
| 5 | 25 | [AN8](questions/ansible/AN8.ru.md) |
| 5 | Ansible 17 | [K18](questions/kubernetes/K18.ru.md) |
| 6 | 26 | [AN9](questions/ansible/AN9.ru.md) |
| 6 | 27 | [AN7](questions/ansible/AN7.ru.md) |
| 6 | 28 | [AN10](questions/ansible/AN10.ru.md) |
| 6 | 29 | [AN11](questions/ansible/AN11.ru.md) |
| 6 | 30 | [AN12](questions/ansible/AN12.ru.md) |
| 6 | Ansible 31 | [P2](questions/practice/P2.ru.md) |
| 7 | 32 | [T1](questions/terraform/T1.ru.md) |
| 7 | 33 | [T2](questions/terraform/T2.ru.md) |
| 7 | 34 | [T3](questions/terraform/T3.ru.md) |
| 7 | 35 | [T5](questions/terraform/T5.ru.md) |
| 7 | 36 | [T6](questions/terraform/T6.ru.md) |
| 7 | 37 | [T7](questions/terraform/T7.ru.md) |
| 7 | 38 | [T8](questions/terraform/T8.ru.md) |
| 7 | 39 | [T9](questions/terraform/T9.ru.md) |
| 7 | 40 | [T10](questions/terraform/T10.ru.md) |
| 7 | 41 | [T11](questions/terraform/T11.ru.md) |
| 8 | 42 | [T12](questions/terraform/T12.ru.md) |
| 8 | 43 | [T13](questions/terraform/T13.ru.md) |
| 8 | 44 | [T1](questions/terraform/T1.ru.md) |
| 8 | 45 | [T21](questions/terraform/T21.ru.md) |
| 8 | Terraform 46 | [P3](questions/practice/P3.ru.md) |
| 9 | 51 | [C1](questions/cicd/C1.ru.md) |
| 9 | Kubernetes 47 | [K28](questions/kubernetes/K28.ru.md) |
| 9 | Kubernetes 48 | [K19](questions/kubernetes/K19.ru.md) |
| 9 | Kubernetes 49 | [K28](questions/kubernetes/K28.ru.md) |
| 9 | Kubernetes 50 | [K28](questions/kubernetes/K28.ru.md) |
| 9 | Kubernetes 52 | [K28](questions/kubernetes/K28.ru.md) |
| 9 | Kubernetes 53 | [K28](questions/kubernetes/K28.ru.md) |
| 9 | Kubernetes 54 | [K28](questions/kubernetes/K28.ru.md) |
| 9 | Kubernetes 55 | [K22](questions/kubernetes/K22.ru.md) |
| 10 | 58 | [O3](questions/observability/O3.ru.md) |
| 10 | Kubernetes 56 | [K8](questions/kubernetes/K8.ru.md) |
| 10 | Kubernetes 57 | [K25](questions/kubernetes/K25.ru.md) |
| 10 | Kubernetes 59 | [K10](questions/kubernetes/K10.ru.md) |
| 10 | Kubernetes 60 — диагностика | [K26](questions/kubernetes/K26.ru.md), [K9](questions/kubernetes/K9.ru.md) |
| 10 | Kubernetes 61 — etcd | [DB1](questions/databases/DB1.ru.md), [K27](questions/kubernetes/K27.ru.md) |
| 11 | Docker & Nginx 62 | [K28](questions/kubernetes/K28.ru.md) |
| 12 | 63 | [O1](questions/observability/O1.ru.md), [O2](questions/observability/O2.ru.md) |
| 12 | 64 | [O2](questions/observability/O2.ru.md) |
| 12 | 65 | [O3](questions/observability/O3.ru.md) |
| 12 | 67 | [O5](questions/observability/O5.ru.md) |
| 12 | 68 | [O6](questions/observability/O6.ru.md) |
| 12 | 69 | [O7](questions/observability/O7.ru.md) |
| 12 | 70 | [O8](questions/observability/O8.ru.md) |
| 12 | Observability & Monitoring 66 | [L11](questions/linux/L11.ru.md) |
| 13 | 71 | [C10](questions/cicd/C10.ru.md) |
| 13 | 72 | [C14](questions/cicd/C14.ru.md) |
| 14 | 73 | [DB2](questions/databases/DB2.ru.md), [DB3](questions/databases/DB3.ru.md) |
| 15 | Virtualization 74 | [K29](questions/kubernetes/K29.ru.md) |
| 15 | Virtualization 75 | [V3](questions/virtualization/V3.ru.md) |
| 15 | Virtualization 76 | [V1](questions/virtualization/V1.ru.md) |
| 15 | Virtualization 77 | [V4](questions/virtualization/V4.ru.md) |
| 15 | Virtualization 78 | [V5](questions/virtualization/V5.ru.md) |
| 16 | 79 | [C17](questions/cicd/C17.ru.md) |
| 17 | 80 | [C4](questions/cicd/C4.ru.md) |
| 17 | 81 | [AN13](questions/ansible/AN13.ru.md) |
| 17 | Scripting 82 | [L30](questions/linux/L30.ru.md) |
| 18 | General SRE / Ops 83 | [P1](questions/practice/P1.ru.md) |
| 18 | General SRE / Ops 84 | [P4](questions/practice/P4.ru.md) |
| 18 | General SRE / Ops 85 | [P5](questions/practice/P5.ru.md) |
