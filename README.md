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

### Hospedagem e infraestrutura

| Componente | Plataforma |
|---|---|
| Front-end | Vercel |
| Back-end | Railway |
| Banco de dados | Supabase |

## 🏗️ Arquitetura da aplicação

A aplicação está organizada em três componentes independentes, hospedados separadamente.

```text
              CLIENTE / ADMINISTRADOR
                       |
                       |
                FRONT-END ANGULAR
                     (Vercel)
                       |
                       |
                 API REST / HTTPS
                       |
                       |
              BACK-END SPRING BOOT
                    (Railway)
                       |
                       |
                 SPRING DATA JPA
                       |
                       |
               BANCO POSTGRESQL
                   (Supabase)
```

O front-end realiza as requisições HTTP para a API REST. O back-end processa as solicitações, aplica as regras de negócio e utiliza o Spring Data JPA para persistir e consultar os dados no PostgreSQL.

## 📂 Estrutura do projeto

O repositório está organizado em dois módulos principais:

```text
AgendamentoBarbearia/
│
├── backEnd-barbearia/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/lggustavo/barbearia/
│   │   │   │       ├── config/
│   │   │   │       ├── controller/
│   │   │   │       ├── dto/
│   │   │   │       │   ├── request/
│   │   │   │       │   └── response/
│   │   │   │       ├── exception/
│   │   │   │       ├── mapper/
│   │   │   │       ├── model/
│   │   │   │       ├── repository/
│   │   │   │       └── service/
│   │   │   └── resources/
│   │   │       ├── db/
│   │   │       │   └── migration/
│   │   │       ├── application.properties
│   │   │       └── application-prod.properties
│   │   └── test/
│   └── pom.xml
│
├── frontEnd-barbearia/
│   ├── src/
│   │   └── app/
│   │       ├── components/
│   │       ├── config/
│   │       ├── guards/
│   │       ├── interceptors/
│   │       ├── models/
│   │       ├── pages/
│   │       ├── services/
│   │       └── utils/
│   └── package.json
│
└── README.md
```

### Organização do back-end

O back-end segue uma organização em camadas, separando as responsabilidades da aplicação:

- **Controller:** recebe as requisições HTTP e retorna as respostas.
- **Service:** concentra as regras de negócio.
- **Repository:** responsável pelo acesso e persistência dos dados.
- **Model:** representa as entidades do domínio.
- **DTO:** define os objetos utilizados na comunicação da API.
- **Mapper:** realiza a conversão entre entidades e DTOs.
- **Config:** concentra as configurações de segurança e infraestrutura.
- **Exception:** centraliza o tratamento de exceções da aplicação.

## 🔌 Principais endpoints

A API disponibiliza endpoints para agendamentos, consulta de barbeiros e gerenciamento administrativo.

### Agendamentos públicos

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/agendamentos` | Realiza um agendamento |
| GET | `/barbeiros` | Lista os barbeiros |
| GET | `/barbeiros/{id}` | Consulta um barbeiro |
| GET | `/barbeiros/{id}/horarios-livres?data=...` | Consulta horários disponíveis |

### Autenticação

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/auth/login` | Realiza a autenticação do administrador |

### Administração

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/admin/agendamentos?data=...` | Consulta agendamentos por data |
| GET | `/admin/agendamentos/horarios-livres` | Consulta horários disponíveis |
| POST | `/admin/agendamentos` | Registra agendamento presencial |
| PATCH | `/admin/agendamentos/{id}/cancelar` | Cancela um agendamento |
| GET | `/admin/agendamentos/grade` | Consulta a grade de horários |
| PATCH | `/admin/agendamentos/{id}/remarcar` | Remarca um agendamento |

**Observação:** os endpoints administrativos exigem autenticação, enquanto os endpoints destinados ao agendamento dos clientes não exigem login.

## ⚙️ Como executar o projeto localmente

### Pré-requisitos

Antes de começar, você precisará ter instalado:

- Java 21 ou superior.
- Maven.
- Node.js e npm.
- PostgreSQL.

### 1. Clonar o repositório

```bash
git clone https://github.com/lgGustavodev/AgendamentoBarbearia.git
```

Entre na pasta do projeto:

```bash
cd AgendamentoBarbearia
```

### 2. Configurar o back-end

Acesse a pasta:

```bash
cd backEnd-barbearia
```

Configure as variáveis de ambiente necessárias:

| Variável | Descrição |
|---|---|
| `DB_URL` | URL de conexão com o PostgreSQL |
| `DB_USERNAME` | Usuário do banco de dados |
| `DB_PASSWORD` | Senha do banco de dados |
| `CORS_ORIGINS` | Origem permitida para acesso ao back-end |
| `ADMIN_USER` | Usuário do administrador |
| `ADMIN_PASSWORD` | Senha do administrador |
| `JWT_SECRET` | Chave secreta utilizada para gerar os tokens JWT |
| `JWT_EXPIRATION_MINUTES` | Tempo de expiração do token em minutos |
| `PORT` | Porta utilizada pela aplicação |

Exemplo de configuração local:

```properties
DB_URL=jdbc:postgresql://localhost:5432/barbearia
DB_USERNAME=postgres
DB_PASSWORD=sua_senha
CORS_ORIGINS=http://localhost:4200
ADMIN_USER=admin
ADMIN_PASSWORD=sua_senha_administrativa
JWT_SECRET=sua_chave_secreta
JWT_EXPIRATION_MINUTES=480
```

**Importante:** os valores acima são exemplos. Configure suas próprias credenciais e não compartilhe senhas ou chaves secretas no repositório.

Execute a aplicação:

```bash
./mvnw spring-boot:run
```

No Windows:

```bash
mvnw.cmd spring-boot:run
```

Caso o Maven Wrapper não esteja disponível, utilize:

```bash
mvn spring-boot:run
```

O back-end estará disponível, por padrão, em:

```text
http://localhost:8080
```

As tabelas do banco são gerenciadas pelas migrations do Flyway.

### 3. Configurar o front-end

Abra outro terminal e acesse a pasta:

```bash
cd frontEnd-barbearia
```

Instale as dependências:

```bash
npm install
```

Verifique a configuração da URL da API no arquivo:

```text
src/app/config/api.config.ts
```

Para execução local, utilize:

```typescript
export const API_URL = 'http://localhost:8080';
```

Inicie o servidor de desenvolvimento:

```bash
npm start
```

A aplicação estará disponível em:

```text
http://localhost:4200
```

## 🔒 Segurança

O painel administrativo utiliza autenticação baseada em JWT, implementada com Spring Security.

Após o login, a API retorna um token de autenticação utilizado nas requisições administrativas.

No front-end, a proteção das rotas administrativas é realizada por meio de um Auth Guard, enquanto um HTTP Interceptor auxilia no envio do token nas requisições autenticadas.

As credenciais administrativas e as chaves secretas devem ser configuradas por variáveis de ambiente.

## 🚀 Deploy

A aplicação está hospedada em serviços independentes:

- **Vercel:** responsável pela disponibilização do front-end Angular.
- **Railway:** responsável pela execução da API Java com Spring Boot.
- **Supabase:** responsável pelo banco de dados PostgreSQL.

Essa separação permite que cada componente seja atualizado e implantado independentemente.

## 👨‍💻 Desenvolvedor

**Luis Gustavo**

Desenvolvedor Full Stack, com atuação em desenvolvimento de aplicações utilizando Java, Spring Boot, Angular e tecnologias relacionadas.

- GitHub: [@lgGustavodev](https://github.com/lgGustavodev)
- LinkedIn: [Luis Gustavo](https://www.linkedin.com/in/luis-gustavo-9b2b6b2a8/)

---

<p align="center">
  Desenvolvido com dedicação para simplificar o agendamento de serviços em barbearias. 💈
</p>
