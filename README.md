# Viagem Planner
**IPIL · Projecto #03 · 2025/2026**

---

## Instalação (XAMPP)

### 1. Coloca os ficheiros
Copia a pasta `viagem-planner` para `C:\xampp\htdocs\`

### 2. Cria a base de dados
- Abre `http://localhost/phpmyadmin`
- Clica em **SQL** → abre `database.sql` com Notepad++ → copia tudo → cola → **Executar**

### 3. Cria os utilizadores demo
- Abre `http://localhost/viagem-planner/backend/setup.php`
- Deve aparecer "Setup OK!"
- **Apaga o ficheiro setup.php depois!**

### 4. Abre o site
`http://localhost/viagem-planner/frontend/index.html`

---

## Contas demo

| Email | Senha | Papel |
|---|---|---|
| elizandro@viagem.ao | 123456 | Viajante |
| admin@viagem.ao | admin123 | Administrador |
| guia@viagem.ao | guia123 | Guia Local |

---

## Funcionalidades

- Autenticação completa (login, registo, logout, recuperação)
- Criar, ver e eliminar viagens com orçamento e moeda
- Itinerário por dias com tipos de paragem e horários
- Gestão de despesas por categoria com totais
- Barra de progresso de orçamento
- Exportação CSV das despesas
- Modo claro e modo escuro
- Dois idiomas: Português e Inglês
- Papéis: Viajante, Guia Local, Administrador
- Painel de estatísticas (total viagens, países, gastos)

---

## Estrutura

```
viagem-planner/
  database.sql
  frontend/
    index.html
    css/style.css
    js/i18n.js, api.js, app.js
  backend/
    setup.php
    config/database.php, helpers.php
    controllers/auth.php, trips.php, itinerary.php, users.php
```

## Tecnologias
- HTML5 · CSS3 · JavaScript puro
- PHP puro · MySQL · XAMPP
- Fontes: Playfair Display + Inter (Google Fonts)
- Ícones: Tabler Icons
