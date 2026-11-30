---
{
  "id": "AN8",
  "topic": "ansible",
  "locale": "ru",
  "sourceRefs": [
    {
      "document": "question-bank-23p",
      "page": 18,
      "item": "Ansible 9"
    },
    {
      "document": "question-bank-23p",
      "page": 19,
      "item": "Ansible 10"
    },
    {
      "document": "devops-bank-29p",
      "page": 23,
      "item": "Ansible 13"
    },
    {
      "document": "devops-bank-29p",
      "page": 23,
      "item": "Ansible 14"
    },
    {
      "document": "topic-bank-18p",
      "page": 5,
      "item": "24"
    },
    {
      "document": "topic-bank-18p",
      "page": 5,
      "item": "25"
    }
  ]
}
---

# Vault и защита чувствительных данных

## Вопрос

Как защитить секреты в Ansible и пользоваться Ansible Vault?

## Ответ

Ansible Vault шифрует переменные или целые файлы для хранения, например пароли и API-токены в репозитории. Создать зашифрованный файл и запустить playbook можно так:

```sh
ansible-vault create secrets.yml
ansible-playbook -i inventory.yml site.yml --ask-vault-pass
```

Playbook должен явно подключать нужный файл, например через `vars_files`; одна опция пароля не подключает произвольный `secrets.yml`. Для разных наборов секретов используют vault IDs. Пароль Vault хранят отдельно от зашифрованных данных; в CI его передают из защищённого secret store, ограничивая доступ и избегая вывода.

Vault защищает данные в зашифрованном виде, но во время выполнения они расшифровываются. Для задач с секретами используют `no_log: true`, для чувствительных файлов при необходимости отключают diff, задают корректные owner/mode и не выводят значения через debug. `no_log` не спасает от любого побочного логирования внешней программы. Возможна интеграция с Vault/облачным Secret Manager вместо хранения значений в Git. Нужны ротация, минимальные права и проверка логов/артефактов на утечки.

## Ключевые пункты

- Ansible Vault шифрует данные при хранении; ключ хранится отдельно.
- Playbook должен подключать файл, а credentials передаются защищённым способом.
- Во время выполнения нужны no_log, контроль diff, прав файлов и логов.

## Источники

- [Ansible: Protecting sensitive data with Vault](https://docs.ansible.com/projects/ansible/latest/vault_guide/index.html)
- [Ansible: Check and diff modes](https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_checkmode.html)
