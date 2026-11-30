---
{
  "id": "AN4",
  "topic": "ansible",
  "locale": "ru",
  "sourceRefs": [
    {
      "document": "question-bank-23p",
      "page": 18,
      "item": "Ansible 8"
    },
    {
      "document": "devops-bank-29p",
      "page": 22,
      "item": "Ansible 5"
    },
    {
      "document": "devops-bank-29p",
      "page": 23,
      "item": "Ansible 12"
    }
  ]
}
---

# Структура ролей и переменных

## Вопрос

Из чего состоит Ansible-роль и как организовать роли, переменные и окружения в большом проекте?

## Ответ

Стандартные компоненты роли:

- `tasks/main.yml` — точка входа задач.
- `handlers/main.yml` — обработчики изменений.
- `templates/` — шаблоны Jinja2, `files/` — статические файлы.
- `defaults/main.yml` — переопределяемые значения по умолчанию с низким приоритетом.
- `vars/main.yml` — переменные роли с более высоким приоритетом.
- `meta/main.yml` — метаданные и зависимости.

Неиспользуемые каталоги можно не создавать. Дополнительно могут быть сценарии Molecule, тесты, собственные модули и plugins; для распространяемого кода удобно использовать collections.

Inventory разделяют по окружениям. Общие параметры групп помещают в `group_vars`, исключения конкретных хостов — в `host_vars`, секреты — в Vault или секретное хранилище. Важно понимать precedence: переменная из `vars` роли может помешать ожидаемому переопределению, поэтому настраиваемый интерфейс обычно находится в defaults. Различия ОС описывают данными и ограниченными ветвлениями по facts, чтобы рост матрицы дистрибутивов не превращался в копии всей роли.

## Ключевые пункты

- Tasks, handlers, templates/files, defaults, vars и meta имеют разные назначения.
- Настраиваемые значения размещают с учётом variable precedence.
- Inventory окружений и group_vars/host_vars разделяют общие параметры, исключения и секреты.

## Источники

- [Ansible: Roles](https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_reuse_roles.html)
- [Ansible: Building inventory](https://docs.ansible.com/projects/ansible/latest/inventory_guide/intro_inventory.html)
