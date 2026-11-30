---
{
  "id": "AN2",
  "topic": "ansible",
  "locale": "ru",
  "sourceRefs": [
    {
      "document": "question-bank-23p",
      "page": 18,
      "item": "Ansible 1"
    },
    {
      "document": "question-bank-23p",
      "page": 18,
      "item": "Ansible 5"
    },
    {
      "document": "devops-bank-29p",
      "page": 22,
      "item": "Ansible 2"
    },
    {
      "document": "devops-bank-29p",
      "page": 23,
      "item": "Ansible 8"
    },
    {
      "document": "topic-bank-18p",
      "page": 5,
      "item": "23"
    }
  ]
}
---

# Идемпотентность задач

## Вопрос

Как обеспечить идемпотентность Ansible-задач и проверить её на практике?

## Ответ

Идемпотентная задача приводит систему к заданному состоянию, а повторный запуск при неизменных входах не выполняет лишние изменения. Обычно используют специализированные модули (`package`, `template`, `user`, `service`) с явным желаемым состоянием. Перезапуск службы выносят в handler, который уведомляется только после изменения конфигурации.

Для неизбежных команд вводят проверку состояния: `creates`, `removes` или предварительную проверку с `when`. Например:

```yaml
- name: Инициализировать данные один раз
  ansible.builtin.command:
    argv: ["/usr/local/bin/init-app", "--data-dir", "/var/lib/app"]
    creates: /var/lib/app/initialized
```

Такой пример корректен, только если команда сама создаёт надёжный маркер завершённой инициализации. `changed_when` управляет отчётом об изменении; он не предотвращает выполнение команды и её побочные эффекты. Универсального параметра `unless` у Ansible-задачи нет.

Проверка включает повторный реальный прогон на тестовом стенде с ожиданием нулевых ненужных changes. `--check --diff` полезны, но поддержка зависит от модуля, а задачи с `check_mode: false` могут выполняться и в check mode. Поэтому линтер и dry run не заменяют тест повторного применения.

## Ключевые пункты

- Желаемое состояние задают через подходящий модуль, а не безусловную команду.
- Creates/removes/when ограничивают запуск; changed_when только описывает результат.
- Идемпотентность подтверждают повторным прогоном, учитывая ограничения check mode.

## Источники

- [Ansible: command module](https://docs.ansible.com/projects/ansible/latest/collections/ansible/builtin/command_module.html)
- [Ansible: Check and diff modes](https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_checkmode.html)
- [Ansible: Handlers](https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_handlers.html)
