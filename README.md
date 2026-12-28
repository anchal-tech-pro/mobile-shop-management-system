

# Mobile Shop Management System

A full-stack web application designed to manage mobile shop operations, including inventory, customers, suppliers, purchases, sales, billing, employees, and business reports.

## Overview

The **Mobile Shop Management System** helps shop owners manage daily business activities through a centralized dashboard. It provides inventory tracking, sales and purchase management, invoice generation, and analytics.

## Features

- **Dashboard:** View business summaries and recent activities.
- **Authentication:** Secure login and protected routes using JWT.
- **Mobile Inventory:** Add, update, delete, search, and manage mobile records.
- **Customer Management:** Maintain customer information.
- **Supplier Management:** Manage supplier records.
- **Purchase Management:** Record purchases and update stock.
- **Sales Management:** Manage sales transactions and inventory changes.
- **Billing & Invoices:** View invoices and print customer bills.
- **Employee Management:** Manage employee records.
- **Reports & Analytics:** View inventory, sales, purchase, and monthly reports.
- **Database Integration:** Store application data in PostgreSQL.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 6, JavaScript |
| Backend | Java 21, Spring Boot 3.5.7 |
| Security | Spring Security, JWT |
| ORM | Spring Data JPA, Hibernate |
| Database | PostgreSQL |
| Build Tool | Maven |
| API Communication | REST API |
| Version Control | Git and GitHub |

## Project Structure

```text
Mobile-Shop-Management/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/mobileshop/
│   │   │   │       ├── config/
│   │   │   │       ├── controller/
│   │   │   │       ├── dto/
│   │   │   │       ├── entity/
│   │   │   │       ├── repository/
│   │   │   │       ├── security/
│   │   │   │       └── service/
│   │   │   └── resources/
│   │   └── test/
│   └── pom.xml
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following software before running the project:

- Java JDK 21
- Apache Maven
- Node.js and npm
- PostgreSQL
- Visual Studio Code (recommended)
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/anchal-tech-pro/mobile-shop-management-system.git
```

```bash
cd mobile-shop-management-system
```

### 2. Database Configuration

Create a PostgreSQL database:

```sql
CREATE DATABASE mobile_shop_db;
```

Configure your database connection in:

`backend/src/main/resources/application.properties`

The application uses environment variables for sensitive configuration:

- `DB_PASSWORD` — PostgreSQL password
- `MOBILE_SHOP_JWT_SECRET` — JWT signing secret

Set these variables in your environment before starting the backend. Never commit actual passwords or JWT secrets to GitHub.

### 3. Run the Backend

Open a terminal inside the `backend` directory.

```bash
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8081
```

### 4. Run the Frontend

Open another terminal inside the `frontend` directory.

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Application Modules

| Module | Purpose |
|---|---|
| Dashboard | Business overview |
| Inventory | Mobile stock management |
| Customers | Customer records |
| Suppliers | Supplier records |
| Purchases | Purchase transactions |
| Sales | Sales transactions |
| Billing | Invoice management |
| Employees | Employee records |
| Reports | Business analytics |
| Authentication | Login and route protection |

## Security

- JWT-based authentication.
- Protected frontend routes.
- Spring Security integration.
- Sensitive configuration stored outside source control.
- PostgreSQL database integration.

## Future Enhancements

- Advanced role-based access control.
- Export reports to Excel and PDF.
- Improved invoice templates.
- Additional business analytics.
- Automated database backups.

## Author

**Anchal Maurya**

GitHub: [@anchal-tech-pro](https://github.com/anchal-tech-pro)

## Repository

[Mobile Shop Management System — GitHub](https://github.com/anchal-tech-pro/mobile-shop-management-system)

---

*Developed as a Full Stack Development project using React, Java Spring Boot, and PostgreSQL.*

