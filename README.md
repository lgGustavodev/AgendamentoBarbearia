# 💈 Agendamento Barbearia Online

Sistema web de agendamento para barbearias, desenvolvido para facilitar o gerenciamento de horários e permitir que clientes agendem serviços de forma simples e prática, sem a necessidade de criar uma conta.

O projeto conta com uma aplicação front-end desenvolvida em Angular, uma API REST com Java e Spring Boot e um banco de dados PostgreSQL.

## 🌐 Acesse o projeto

| Recurso | Link |
|---|---|
| Aplicação Web | [Agendamento Barbearia Online](https://agendamento-barbearia-olive.vercel.app/) |
| Painel Administrativo | [Acessar Painel](https://agendamento-barbearia-olive.vercel.app/painel) |
| API Back-end | [API no Railway](https://agendamentobarbearia-production-8001a191.up.railway.app) |
| Repositório | [GitHub](https://github.com/lgGustavodev/AgendamentoBarbearia) |

## 📖 Sobre o projeto

O Agendamento Barbearia Online foi desenvolvido com o objetivo de digitalizar o processo de agendamento de uma barbearia, oferecendo uma experiência simples para os clientes e ferramentas de gerenciamento para o administrador.

A aplicação possui dois ambientes principais:

- **Área do cliente:** permite consultar barbeiros, visualizar horários disponíveis e realizar agendamentos sem precisar fazer login.
- **Painel administrativo:** permite que o administrador gerencie a agenda, consulte agendamentos e realize operações administrativas após autenticação.

## 📌 Estado atual do projeto e evolução

Esta é a **primeira versão do Agendamento Barbearia Online**, desenvolvida com o objetivo de estabelecer uma base funcional para o sistema e validar os principais fluxos de agendamento e gerenciamento administrativo.

Nesta etapa inicial, a prioridade foi implementar as funcionalidades essenciais e disponibilizar a aplicação em produção, sem aprofundar tanto a modularização e a componentização do front-end.

Com isso, algumas páginas e serviços ainda concentram uma quantidade maior de responsabilidades e lógica de negócio do que o ideal para uma aplicação de maior escala.

Essa decisão foi consciente para o escopo inicial do projeto. A ideia é utilizar esta versão como ponto de partida para uma evolução gradual da arquitetura, buscando:

- Melhor divisão das responsabilidades entre componentes.
- Componentes menores, reutilizáveis e com responsabilidades bem definidas.
- Serviços mais enxutos, evitando a concentração excessiva de lógica.
- Melhor organização e manutenção do código.
- Maior facilidade para implementar testes e novas funcionalidades.

O objetivo das próximas versões é evoluir a estrutura do projeto sem comprometer as funcionalidades já implementadas, aplicando boas práticas de desenvolvimento e aprimorando sua organização arquitetural.

## ✨ Funcionalidades

### 👤 Área do cliente

- Visualização dos barbeiros disponíveis.
- Seleção de data para agendamento.
- Consulta de horários disponíveis.
- Agendamento sem necessidade de cadastro ou login.
- Preenchimento de nome e telefone.
- Consulta de disponibilidade dos horários.

### 🔐 Painel administrativo

- Autenticação de administrador utilizando JWT.
- Acesso protegido ao painel administrativo.
- Visualização da agenda de agendamentos.
- Consulta e filtragem de agendamentos por barbeiro.
- Registro de agendamentos presenciais.
- Cancelamento de agendamentos.
- Remarcação de horários.
- Visualização da grade de horários.
- Atualização automática das informações da agenda a cada 15 segundos.

## 🛠️ Tecnologias utilizadas

### Back-end

- Java 21
- Spring Boot
- Spring Data JPA
- Spring Security
- JWT (JSON Web Token)
- PostgreSQL
- Flyway
- Bean Validation
- Maven
- Lombok

### Front-end

- Angular
- TypeScript
- RxJS
- Angular Router
- Reactive Forms
- HTML5
- CSS3

### Banco de dados

- PostgreSQL
- Supabase
