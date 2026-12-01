# devflow-recuperacao
# DevFlow — Gestão de Projetos e Produtividade

Aplicação web Full-Stack desenvolvida para o Trabalho Prático de Recuperação da Avaliação Objetiva do curso Técnico em Desenvolvimento de Sistemas (SENAI — Santa Catarina, unidade curricular de Programação de Aplicativos). O sistema reúne cadastro e gerenciamento de projetos (CRUD), controle de orçamento com alerta em 80% do limite de R$ 5.000,00, validações em tempo real, alternância de tema (Modo Claro / Modo Escuro) e cronômetro Pomodoro com contagem de ciclos.

## Identificação
* **Aluno:** João Vitor dos Santos de Jesus
* **Turma:** T DESI 2026/1 N1
* **Docente:** Alceu Matteucci Junior

## Tecnologias Utilizadas
* **Front-end:** HTML5, CSS3 (fonte Inter e layout responsivo) e JavaScript (Vanilla JS, DOM, eventos e Fetch API)
* **Back-end:** Node.js, Express, CORS e `mysql2`
* **Banco de Dados:** MySQL (`devflow_db`)
* **Versionamento:** Git e GitHub

## Estrutura do Repositório
```text
devflow-recuperacao/
├── backend/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── database.sql
├── .gitignore
└── README.md