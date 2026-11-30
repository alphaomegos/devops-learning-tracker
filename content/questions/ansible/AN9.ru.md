---
{
  "id": "AN9",
  "topic": "ansible",
  "locale": "ru",
  "sourceRefs": [
    {
      "document": "question-bank-23p",
      "page": 19,
      "item": "Ansible 11"
    },
    {
      "document": "devops-bank-29p",
      "page": 23,
      "item": "Ansible 15"
    },
    {
      "document": "topic-bank-18p",
      "page": 6,
      "item": "26"
    }
  ]
}
---

# Динамическое include и статическое import

## Вопрос

Чем отличаются include_tasks/include_role и import_tasks/import_role в Ansible?

## Ответ

`import_tasks` и `import_role` подключают содержимое статически при разборе playbook. `include_tasks` и `include_role` обрабатываются динамически во время выполнения, когда Ansible доходит до задачи подключения. Для целого playbook используют `import_playbook`.

Динамический include удобен, когда имя файла или выбор роли зависит от результата предыдущей задачи, текущих facts или элемента цикла. Статический import полезен для заранее известного набора задач и более предсказуемого просмотра через `--list-tasks` и теги.

Условия и теги ведут себя по-разному: у import соответствующие параметры обычно наследуются импортированными задачами, а условие у include управляет самим включением. Нельзя считать эти варианты полностью взаимозаменяемыми. При циклах, handlers и использовании тегов проверяют конкретное поведение выбранной конструкции. Старое общее слово `include` в примерах лучше заменять конкретным действием `include_tasks` или `include_role`, чтобы назначение было явным.

## Ключевые пункты

- Import раскрывает известные задачи статически, include выбирается при выполнении.
- Include подходит для runtime-данных и циклов.
- Различаются наследование условий/тегов и видимость задач при предварительном просмотре.

## Источники

- [Ansible: Dynamic includes and static imports](https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_reuse.html)
