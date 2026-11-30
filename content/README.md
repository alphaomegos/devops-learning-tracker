# Банк вопросов

**171 вопросов · 12 тем.** Основной язык — русский.

Этот каталог собирается из Markdown-карточек командой `npm run content:build`. Правь сами карточки; затем обновляй каталог этой командой.

[Как редактировать и переводить](AUTHORING.md) · [Отчёт о переносе из PDF](IMPORT_REPORT.md) · [Архив «Демо»](demo/README.md)

| Код | Тема | Вопросов |
|---|---|---:|
| L | [Linux](#linux) | 30 |
| N | [Сети и Cloudflare](#networking) | 17 |
| V | [Виртуализация](#virtualization) | 6 |
| D | [Docker и контейнеры](#containers) | 12 |
| K | [Kubernetes](#kubernetes) | 29 |
| A | [AWS](#aws) | 8 |
| T | [Terraform](#terraform) | 21 |
| AN | [Ansible](#ansible) | 13 |
| C | [CI/CD и GitOps](#cicd) | 17 |
| O | [Наблюдаемость](#observability) | 8 |
| DB | [Базы данных и хранение](#databases) | 5 |
| P | [Инженерная практика](#practice) | 5 |

<a id="linux"></a>

## Linux

Процессы, ресурсы, файловые системы и диагностика ОС.

- [**L1** — Код завершения команды и конвейера](questions/linux/L1.ru.md)
- [**L2** — Значение $0 в Bash](questions/linux/L2.ru.md)
- [**L3** — Жёсткие и символические ссылки](questions/linux/L3.ru.md)
- [**L4** — Закончились место или inode](questions/linux/L4.ru.md)
- [**L5** — Удалённые файлы продолжают занимать место](questions/linux/L5.ru.md)
- [**L6** — Root не может удалить файл](questions/linux/L6.ru.md)
- [**L7** — Zombie process](questions/linux/L7.ru.md)
- [**L8** — ps, top, free и vmstat](questions/linux/L8.ru.md)
- [**L9** — Load average](questions/linux/L9.ru.md)
- [**L10** — Высокий load при свободном CPU](questions/linux/L10.ru.md)
- [**L11** — Диагностика производительности Linux](questions/linux/L11.ru.md)
- [**L12** — Системные вызовы](questions/linux/L12.ru.md)
- [**L13** — Namespaces и cgroups](questions/linux/L13.ru.md)
- [**L14** — Процесс, слушающий порт](questions/linux/L14.ru.md)
- [**L15** — SIGTERM и SIGKILL](questions/linux/L15.ru.md)
- [**L16** — Роль PID 1](questions/linux/L16.ru.md)
- [**L17** — sed и awk](questions/linux/L17.ru.md)
- [**L18** — Пользователи, группы и NSS](questions/linux/L18.ru.md)
- [**L19** — Диагностика через dmesg](questions/linux/L19.ru.md)
- [**L20** — Аргументы Bash-скрипта](questions/linux/L20.ru.md)
- [**L21** — Параллельные Bash-функции](questions/linux/L21.ru.md)
- [**L22** — Bash health check сервиса](questions/linux/L22.ru.md)
- [**L23** — LVM: PV, VG и LV](questions/linux/L23.ru.md)
- [**L24** — Перенос LVM на другой диск](questions/linux/L24.ru.md)
- [**L25** — Метрики дисковой производительности](questions/linux/L25.ru.md)
- [**L26** — Состояния процессов](questions/linux/L26.ru.md)
- [**L27** — Измерение времени команды](questions/linux/L27.ru.md)
- [**L28** — Сборка RPM из SRPM](questions/linux/L28.ru.md)
- [**L29** — Разбор сложного Linux-инцидента](questions/linux/L29.ru.md)
- [**L30** — Эксплуатационные Bash/Python-скрипты](questions/linux/L30.ru.md)

<a id="networking"></a>

## Сети и Cloudflare

TCP/IP, DNS, HTTP, маршрутизация и пограничные сервисы.

- [**N1** — Протокол ping](questions/networking/N1.ru.md)
- [**N2** — Синхронизация времени](questions/networking/N2.ru.md)
- [**N3** — Проверка UDP между машинами](questions/networking/N3.ru.md)
- [**N4** — Модель OSI и уровни сервера](questions/networking/N4.ru.md)
- [**N5** — Путь HTTP-запроса](questions/networking/N5.ru.md)
- [**N6** — Балансировка L4 и L7](questions/networking/N6.ru.md)
- [**N7** — Для чего используют Cloudflare](questions/networking/N7.ru.md)
- [**N8** — Bonding, LACP, bridge и VLAN](questions/networking/N8.ru.md)
- [**N9** — VRRP и виртуальный IP](questions/networking/N9.ru.md)
- [**N10** — DNS-only и proxied в Cloudflare](questions/networking/N10.ru.md)
- [**N11** — Базовая настройка WAF](questions/networking/N11.ru.md)
- [**N12** — Кэширование на CDN](questions/networking/N12.ru.md)
- [**N13** — TLS между клиентом, Cloudflare и origin](questions/networking/N13.ru.md)
- [**N14** — TCP three-way handshake](questions/networking/N14.ru.md)
- [**N15** — HTTP keep-alive](questions/networking/N15.ru.md)
- [**N16** — TTL и кэширование DNS](questions/networking/N16.ru.md)
- [**N17** — Основы BGP](questions/networking/N17.ru.md)

<a id="virtualization"></a>

## Виртуализация

KVM, виртуальные машины, гипервизоры и тестовые стенды.

- [**V1** — Контейнеры и виртуальные машины](questions/virtualization/V1.ru.md)
- [**V2** — KVM на AlmaLinux](questions/virtualization/V2.ru.md)
- [**V3** — Bare metal и VM](questions/virtualization/V3.ru.md)
- [**V4** — libvirt и Vagrant](questions/virtualization/V4.ru.md)
- [**V5** — Эксплуатация KVM, VMware и OpenStack](questions/virtualization/V5.ru.md)
- [**V6** — Серверное оборудование и удалённое управление](questions/virtualization/V6.ru.md)

<a id="containers"></a>

## Docker и контейнеры

Образы, Dockerfile, сети, хранение и запуск контейнеров.

- [**D1** — Image и container](questions/containers/D1.ru.md)
- [**D2** — Связь контейнеров на двух хостах](questions/containers/D2.ru.md)
- [**D3** — Docker bridge и host network](questions/containers/D3.ru.md)
- [**D4** — Образ для готового бинарника](questions/containers/D4.ru.md)
- [**D5** — Уменьшение размера Docker image](questions/containers/D5.ru.md)
- [**D6** — Multi-stage build](questions/containers/D6.ru.md)
- [**D7** — CMD и ENTRYPOINT](questions/containers/D7.ru.md)
- [**D8** — Exec и shell формы команды](questions/containers/D8.ru.md)
- [**D9** — Docker HEALTHCHECK](questions/containers/D9.ru.md)
- [**D10** — Сохранение данных Docker](questions/containers/D10.ru.md)
- [**D11** — ARM64-образ на x86 и multi-arch](questions/containers/D11.ru.md)
- [**D12** — Dockerfile для Node.js](questions/containers/D12.ru.md)

<a id="kubernetes"></a>

## Kubernetes

Нагрузки, сеть, хранение, Helm и эксплуатация кластеров.

- [**K1** — Компоненты Kubernetes](questions/kubernetes/K1.ru.md)
- [**K2** — Workload-ресурсы Kubernetes](questions/kubernetes/K2.ru.md)
- [**K3** — Отдельный Pod и Deployment](questions/kubernetes/K3.ru.md)
- [**K4** — Почему Pod или контейнер появляется снова](questions/kubernetes/K4.ru.md)
- [**K5** — Pod и контейнер](questions/kubernetes/K5.ru.md)
- [**K6** — Несколько контейнеров в Pod](questions/kubernetes/K6.ru.md)
- [**K7** — Стратегии обновления приложения](questions/kubernetes/K7.ru.md)
- [**K8** — Liveness, readiness и startup probes](questions/kubernetes/K8.ru.md)
- [**K9** — Диагностика Pod, который не запускается](questions/kubernetes/K9.ru.md)
- [**K10** — CrashLoopBackOff](questions/kubernetes/K10.ru.md)
- [**K11** — Путь внешнего запроса до Pod](questions/kubernetes/K11.ru.md)
- [**K12** — Типы Service](questions/kubernetes/K12.ru.md)
- [**K13** — Ingress и Service LoadBalancer](questions/kubernetes/K13.ru.md)
- [**K14** — CNI и сеть Pod](questions/kubernetes/K14.ru.md)
- [**K15** — kube-proxy и реализация ClusterIP](questions/kubernetes/K15.ru.md)
- [**K16** — Namespaces Kubernetes](questions/kubernetes/K16.ru.md)
- [**K17** — Role, ClusterRole и привязки RBAC](questions/kubernetes/K17.ru.md)
- [**K18** — Kubespray на VM и bare metal](questions/kubernetes/K18.ru.md)
- [**K19** — Helm: chart и release](questions/kubernetes/K19.ru.md)
- [**K20** — Helm values, шаблоны и точка](questions/kubernetes/K20.ru.md)
- [**K21** — Секреты в Helm и pipeline](questions/kubernetes/K21.ru.md)
- [**K22** — Deployment и StatefulSet](questions/kubernetes/K22.ru.md)
- [**K23** — Персистентность в Deployment](questions/kubernetes/K23.ru.md)
- [**K24** — PostgreSQL в Kubernetes](questions/kubernetes/K24.ru.md)
- [**K25** — Масштабирование Pod и узлов](questions/kubernetes/K25.ru.md)
- [**K26** — Обновление Kubernetes-кластера](questions/kubernetes/K26.ru.md)
- [**K27** — etcd: кворум и восстановление](questions/kubernetes/K27.ru.md)
- [**K28** — Матрица тестирования пакетов в Kubernetes](questions/kubernetes/K28.ru.md)
- [**K29** — Тестовый Kubernetes-кластер на VM](questions/kubernetes/K29.ru.md)

<a id="aws"></a>

## AWS

Облачные сервисы, VPC, балансировка и доступ к данным.

- [**A1** — Выбор платформы для приложений и контейнеров](questions/aws/A1.ru.md)
- [**A2** — Нормализация логов в AWS](questions/aws/A2.ru.md)
- [**A3** — Ограничение доступа по IP: SG, NACL и WAF](questions/aws/A3.ru.md)
- [**A4** — Типы балансировщиков AWS](questions/aws/A4.ru.md)
- [**A5** — Приватная связь между VPC](questions/aws/A5.ru.md)
- [**A6** — Приватная подсеть и IP-политика S3](questions/aws/A6.ru.md)
- [**A7** — Выбор базы данных AWS](questions/aws/A7.ru.md)
- [**A8** — Public и private subnet, IGW и NAT](questions/aws/A8.ru.md)

<a id="terraform"></a>

## Terraform

Состояние, модули, окружения и безопасные изменения.

- [**T1** — Terraform и инфраструктура как код](questions/terraform/T1.ru.md)
- [**T2** — Риски Infrastructure as Code](questions/terraform/T2.ru.md)
- [**T3** — План и применение изменений](questions/terraform/T3.ru.md)
- [**T4** — Bootstrap зависимых модулей](questions/terraform/T4.ru.md)
- [**T5** — Совместная работа со state и блокировками](questions/terraform/T5.ru.md)
- [**T6** — Окружения dev, stage и prod](questions/terraform/T6.ru.md)
- [**T7** — Назначение и выбор backend](questions/terraform/T7.ru.md)
- [**T8** — Provisioners и их ограничения](questions/terraform/T8.ru.md)
- [**T9** — Секреты в Terraform](questions/terraform/T9.ru.md)
- [**T10** — Много экземпляров: count и for_each](questions/terraform/T10.ru.md)
- [**T11** — Переиспользуемые модули](questions/terraform/T11.ru.md)
- [**T12** — Обновление провайдера](questions/terraform/T12.ru.md)
- [**T13** — Изменения без простоя](questions/terraform/T13.ru.md)
- [**T14** — Безопасный процесс изменений](questions/terraform/T14.ru.md)
- [**T15** — Import, replace и изменение адреса](questions/terraform/T15.ru.md)
- [**T16** — Импорт существующей EC2](questions/terraform/T16.ru.md)
- [**T17** — Неожиданная замена ресурса](questions/terraform/T17.ru.md)
- [**T18** — Обнаружение и исправление drift](questions/terraform/T18.ru.md)
- [**T19** — Провайдеры и alias](questions/terraform/T19.ru.md)
- [**T20** — Перенос ресурса между модулями](questions/terraform/T20.ru.md)
- [**T21** — Граница Terraform и настройки ОС](questions/terraform/T21.ru.md)

<a id="ansible"></a>

## Ansible

Роли, inventory, идемпотентность и автоматизация настройки.

- [**AN1** — Параллельность и время выполнения](questions/ansible/AN1.ru.md)
- [**AN2** — Идемпотентность задач](questions/ansible/AN2.ru.md)
- [**AN3** — Роли и playbook](questions/ansible/AN3.ru.md)
- [**AN4** — Структура ролей и переменных](questions/ansible/AN4.ru.md)
- [**AN5** — Модули и собственные расширения](questions/ansible/AN5.ru.md)
- [**AN6** — Command и shell](questions/ansible/AN6.ru.md)
- [**AN7** — Статический и динамический inventory](questions/ansible/AN7.ru.md)
- [**AN8** — Vault и защита чувствительных данных](questions/ansible/AN8.ru.md)
- [**AN9** — Динамическое include и статическое import](questions/ansible/AN9.ru.md)
- [**AN10** — Handlers и реакция на изменения](questions/ansible/AN10.ru.md)
- [**AN11** — Поиск медленных задач](questions/ansible/AN11.ru.md)
- [**AN12** — CI для Ansible-проекта](questions/ansible/AN12.ru.md)
- [**AN13** — Подготовка окружения для тестирования пакетов](questions/ansible/AN13.ru.md)

<a id="cicd"></a>

## CI/CD и GitOps

Пайплайны, стратегии доставки, GitOps и DevSecOps.

- [**C1** — CI/CD и устройство pipeline](questions/cicd/C1.ru.md)
- [**C2** — Unit, integration и smoke](questions/cicd/C2.ru.md)
- [**C3** — Типы Jenkins jobs](questions/cicd/C3.ru.md)
- [**C4** — Обновление RPM/DEB-пакета](questions/cicd/C4.ru.md)
- [**C5** — Стандартизация pipelines](questions/cicd/C5.ru.md)
- [**C6** — Хранилища артефактов и OCI registry](questions/cicd/C6.ru.md)
- [**C7** — SonarQube и quality gate](questions/cicd/C7.ru.md)
- [**C8** — Продвижение одного артефакта](questions/cicd/C8.ru.md)
- [**C9** — Rollback приложения и данных](questions/cicd/C9.ru.md)
- [**C10** — Trunk-based development и GitFlow](questions/cicd/C10.ru.md)
- [**C11** — Секреты и доверие в CI/CD](questions/cicd/C11.ru.md)
- [**C12** — Jenkins shared library](questions/cicd/C12.ru.md)
- [**C13** — Диагностика упавшего pipeline](questions/cicd/C13.ru.md)
- [**C14** — Принципы и внедрение GitOps](questions/cicd/C14.ru.md)
- [**C15** — Canary с маршрутизацией и без неё](questions/cicd/C15.ru.md)
- [**C16** — Flux HelmRelease и изменения ConfigMap](questions/cicd/C16.ru.md)
- [**C17** — Безопасность в процессе доставки](questions/cicd/C17.ru.md)

<a id="observability"></a>

## Наблюдаемость

Метрики, логи, алерты и поиск причин сбоев.

- [**O1** — Netdata для диагностики системы](questions/observability/O1.ru.md)
- [**O2** — Rsyslog и логи сборки](questions/observability/O2.ru.md)
- [**O3** — Наблюдаемость Kubernetes](questions/observability/O3.ru.md)
- [**O4** — Роль Alertmanager](questions/observability/O4.ru.md)
- [**O5** — ClickHouse для логов](questions/observability/O5.ru.md)
- [**O6** — Loki, Alloy и Grafana](questions/observability/O6.ru.md)
- [**O7** — PromQL и LogQL](questions/observability/O7.ru.md)
- [**O8** — Полезные dashboards и alerts](questions/observability/O8.ru.md)

<a id="databases"></a>

## Базы данных и хранение

PostgreSQL, Redis, MongoDB, Kafka и системы хранения.

- [**DB1** — NFS, Ceph и S3](questions/databases/DB1.ru.md)
- [**DB2** — Медленные запросы и блокировки PostgreSQL](questions/databases/DB2.ru.md)
- [**DB3** — Практические сценарии Redis](questions/databases/DB3.ru.md)
- [**DB4** — Практическая работа с MongoDB](questions/databases/DB4.ru.md)
- [**DB5** — Эксплуатационные основы Kafka](questions/databases/DB5.ru.md)

<a id="practice"></a>

## Инженерная практика

Архитектура, надёжность, документация и профессиональный опыт.

- [**P1** — Самопрезентация и личный вклад](questions/practice/P1.ru.md)
- [**P2** — Совместная автоматизация Terraform, Ansible и Docker](questions/practice/P2.ru.md)
- [**P3** — Масштабирование сервиса и узкие места](questions/practice/P3.ru.md)
- [**P4** — Высокая доступность и устойчивость к отказам](questions/practice/P4.ru.md)
- [**P5** — Runbook, ADR и onboarding-документация](questions/practice/P5.ru.md)
