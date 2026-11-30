---
{
  "id": "AN7",
  "topic": "ansible",
  "locale": "ru",
  "sourceRefs": [
    {
      "document": "question-bank-23p",
      "page": 18,
      "item": "Ansible 6"
    },
    {
      "document": "question-bank-23p",
      "page": 18,
      "item": "Ansible 7"
    },
    {
      "document": "devops-bank-29p",
      "page": 23,
      "item": "Ansible 10"
    },
    {
      "document": "devops-bank-29p",
      "page": 23,
      "item": "Ansible 11"
    },
    {
      "document": "topic-bank-18p",
      "page": 6,
      "item": "27"
    }
  ]
}
---

# Статический и динамический inventory

## Вопрос

Что такое Ansible inventory и как поддерживать актуальный список хостов в облаке?

## Ответ

Inventory определяет хосты, группы и связанные с ними переменные. Статический вариант может быть INI или YAML:

```ini
[debian]
debian-test ansible_host=192.0.2.10 ansible_user=automation

[ubuntu]
ubuntu-test ansible_host=192.0.2.11 ansible_user=automation
```

Группы позволяют выбирать целевые узлы и задавать общие параметры в `group_vars`; отдельные исключения размещают в `host_vars`. Окружения разделяют, а перед применением проверяют выбранный inventory.

Для динамических инфраструктур inventory plugin запрашивает API AWS, OpenStack или другой системы и группирует машины по тегам/атрибутам. Внешний скрипт с JSON-выводом также возможен, но готовый plugin обычно удобнее поддерживать. Нужно учитывать права чтения API, кэширование, пагинацию и однозначность имён. Проверка состава:

```sh
ansible-inventory -i inventory.yml --graph
ansible-playbook -i inventory.yml site.yml --list-hosts
```

Вывод `--list` полезен для диагностики, но может показать переменные; его не публикуют без проверки на секреты.

## Ключевые пункты

- Inventory включает хосты, группы и переменные подключения.
- В облаке готовые inventory plugins получают актуальные хосты через API.
- Перед запуском проверяют состав и окружение, учитывая кэш и права.

## Источники

- [Ansible: Building inventory](https://docs.ansible.com/projects/ansible/latest/inventory_guide/intro_inventory.html)
