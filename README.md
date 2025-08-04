# 🛒 Real-Time E-commerce Platform (NestJS + RabbitMQ + gRPC + Socket.IO + MongoDB)

Uma plataforma moderna de e-commerce orientada a microserviços, com atualizações em tempo real, comunicação assíncrona entre serviços e persistência de dados flexível. Construída com NestJS, RabbitMQ, gRPC, Socket.IO e Mongoose.

---

## 🧱 Tecnologias Principais

- **[NestJS](https://nestjs.com/):** Framework principal para construção dos microserviços.
- **[RabbitMQ](https://www.rabbitmq.com/):** Broker de mensagens para comunicação assíncrona.
- **[Socket.IO](https://socket.io/):** Comunicação em tempo real com os clientes.
- **[gRPC](https://grpc.io/):** Comunicação eficiente entre microserviços.
- **[MongoDB + Mongoose](https://mongoosejs.com/):** Banco NoSQL e ODM para persistência flexível.

---

## ⚙️ Arquitetura E.D.A

- **Microsserviços independentes e escaláveis**
- **Mensageria com RabbitMQ** para eventos como `order.placed`, `payment.completed`
- **Comunicação via gRPC** entre serviços internos como `UserService` e `InventoryService`
- **Atualizações via WebSocket/Socket.IO** para notificações em tempo real
- **Banco MongoDB** com schemas desacoplados por domínio

---

## 📐 Módulos

### UsersService
- Registro, autenticação JWT, roles
- API exposta via gRPC

### ProductsService
- Cadastro, listagem e atualização de produtos
- Estoque e promoções

### OrdersService
- Criação e rastreamento de pedidos
- Emissão de eventos: `order.placed`

### PaymentsService
- Processamento assíncrono de pagamentos
- Emissão de eventos: `payment.completed`, `payment.failed`

### InventoryService
- Validação e controle de estoque
- gRPC para leitura/validação
- RabbitMQ para escuta de pedidos

### NotificationsGateway
- Emissão de eventos em tempo real com Socket.IO
- Comunicação com cliente via WebSocket

---

## 📜 Regras de Negócio

### 🧑‍💼 Usuários
- Usuários podem ser **clientes** ou **administradores**
- Confirmação de e-mail obrigatória
- Ações administrativas exigem role `admin`

### 📦 Produtos
- Não podem ser adicionados ao carrinho se fora de estoque
- Não podem ser removidos se vinculados a pedidos
- Suporte a promoções com validade

### 🛒 Pedidos
- Validação de estoque antes da criação
- Tempo limite de pagamento: 15 minutos
- Atualizações em tempo real do status:
  `PENDING_PAYMENT` → `PAID` → `SHIPPED` → `DELIVERED`

### 💰 Pagamentos
- Processados assíncronamente via fila
- Falhas de pagamento cancelam pedido e restauram estoque
- Sucesso aciona desconto definitivo no estoque

### 📉 Estoque
- Estoque só é descontado após pagamento aprovado
- Alerta de baixo estoque enviado via evento `stock.low`

### 🛎️ Notificações
- WebSocket envia notificações de status em tempo real
- Admins são alertados sobre falhas e baixos estoques

---

## 📬 Eventos do Sistema (RabbitMQ)

| Evento              | Emitido por         | Consumido por                    |
|---------------------|---------------------|----------------------------------|
| `order.placed`      | OrdersService       | PaymentsService, InventoryService |
| `payment.completed` | PaymentsService     | OrdersService, NotificationsGateway |
| `payment.failed`    | PaymentsService     | OrdersService, NotificationsGateway |
| `stock.low`         | InventoryService    | NotificationsGateway             |

---

## 🧪 Testes

- Testes unitários com **Jest**
- Testes e2e com **Cypress** (opcional)
- Mock de RabbitMQ e WebSocket para testes isolados

---

## 🚀 Execução Local

### Pré-requisitos

- Node.js 18+
- Docker + Docker Compose
- MongoDB
- RabbitMQ

### Subindo os serviços

```bash
docker-compose up --build
```

### Instalação manual
```bash
# Instalar dependências
npm install

# Iniciar microsserviços
npm run start:dev
```

---

### 📁 Estrutura Sugerida

```bash
/apps
  /users
  /orders
  /products
  /payments
  /inventory
  /notifications
/libs
  /common
  /dto
  /interfaces
```

---

### Segurança

Autenticação JWT

Autorização por roles (admin, customer)

Proteção dos WebSockets com token

Rate limiting para APIs públicas

---

### 📃 Licença
MIT © 2025 — Projeto fictício criado para fins educacionais.

----
