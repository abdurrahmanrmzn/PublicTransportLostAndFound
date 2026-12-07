# TransitFind – Public Transport Lost and Found System

**A web-based platform for reporting, managing, and recovering lost belongings across public transportation services.**

[![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Framework-Express-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![SQL Server](https://img.shields.io/badge/Database-Microsoft%20SQL%20Server-CC2927?logo=microsoftsqlserver&logoColor=white)](https://www.microsoft.com/en-us/sql-server)
[![License](https://img.shields.io/badge/License-Academic%20Project-lightgrey)](#license)

---

## Overview

TransitFind is a full-stack web application designed to improve the management and recovery of lost belongings on public transportation services in Sri Lanka.

The system provides a centralised platform where passengers can report lost items, submit found-item reports, browse published items, receive matching suggestions, and submit recovery claims.

Depot staff manage found-item verification and claim processing, while administrators oversee users, depot operations, and system activities.

The application uses a **priority-based matching algorithm** to identify potentially matching lost and found reports using relevant item and journey information.

## Key Features

### Passenger
- User registration and authentication.
- Submit lost-item reports with relevant details and optional images.
- Browse and search published found items.
- Receive priority-based matching suggestions.
- Submit and track recovery claims.
- Receive system notifications.

### Depot Staff
- Access depot-specific dashboards.
- Confirm physical receipt of reported found items.
- Manage and review passenger claims.
- Approve or reject recovery claims.
- Confirm physical handover of recovered items.

### Administrator
- View system dashboard information.
- Review and approve depot staff registrations.
- Manage user accounts.
- Create and manage depots.
- Activate or deactivate users and depots.

## Priority-Based Matching Algorithm

TransitFind implements a rule-based weighted scoring algorithm to identify potentially matching lost and found reports.

The algorithm evaluates five matching criteria:

| Matching Criterion | Weight |
|---|---:|
| Journey / Location | 35 |
| Category | 25 |
| Date | 20 |
| Colour | 10 |
| Description Keywords | 10 |
| **Total** | **100** |

### Matching Process

1. Transport type and category compatibility are checked.
2. Journey or location information is compared.
3. Reported dates are compared using a three-day matching window.
4. Colour information is compared using normalised text.
5. Description keywords are compared to calculate keyword overlap.
6. The individual scores are combined into a final score.
7. Potential matches scoring **50% or above** are returned and sorted by score.

**Note:** The matching score represents a priority indicator, not the probability of successful recovery or proof of item ownership. The algorithm uses rule-based comparisons and does not implement AI, image recognition, or GPS-based distance matching.

## Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router
- Lucide React

### Backend
- Node.js
- Express.js
- RESTful APIs
- JSON Web Tokens (JWT)
- bcryptjs
- Multer

### Database
- Microsoft SQL Server
- SQL Server Express
- Microsoft SQL Server Management Studio (SSMS)

### Development Tools
- Visual Studio Code
- Git and GitHub
- Postman

## System Architecture

TransitFind follows a client-server architecture.

```text
        React Frontend
        (Vite + Tailwind)
               |
               | HTTP Requests
               | Axios / JSON
               |
        Express Backend
        (Node.js)
               |
       Authentication &
       Business Logic
               |
               |
        SQL Server
        Database
```

The frontend communicates with the backend through REST APIs. The backend handles authentication, validation, business logic, and database operations before returning responses to the frontend.

## Database Design

The system uses a relational database consisting of 11 main tables:

| No. | Table |
|---:|---|
| 1 | Users |
| 2 | Depots |
| 3 | Categories |
| 4 | TransportRoutes |
| 5 | Locations |
| 6 | RouteStops |
| 7 | LostItems |
| 8 | FoundItems |
| 9 | ItemImages |
| 10 | Claims |
| 11 | Notifications |

Primary keys and foreign keys establish relationships between users, reports, transport information, depots, claims, images, and notifications.

## Main Workflow

1. A passenger submits a lost-item or found-item report.
2. Found-item reports remain pending until depot staff physically confirm receipt.
3. Confirmed found items become available for passengers to browse.
4. The matching algorithm identifies potentially relevant lost and found reports.
5. Passengers can submit claims for found items.
6. Depot staff review claims and approve or reject them.
7. Approved claims proceed to physical collection at the relevant depot.
8. Depot staff confirm the handover, and the item is marked as collected.

## Security and Validation

The application incorporates several security and validation mechanisms:

- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based access control.
- Account activation and approval checks.
- Depot-specific access restrictions.
- Image file type and content validation.
- Maximum image upload size of 2 MB per file.
- Maximum of three uploaded images per request.
- Restricted Cross-Origin Resource Sharing (CORS).
- Backend input validation and centralised error handling.

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Ensure the following are installed:

- [Node.js](https://nodejs.org/)
- [Microsoft SQL Server Express](https://www.microsoft.com/en-us/sql-server/sql-server-downloads)
- [SQL Server Management Studio](https://learn.microsoft.com/en-us/ssms/install/install)
- [Microsoft ODBC Driver 18 for SQL Server](https://learn.microsoft.com/en-us/sql/connect/odbc/download-odbc-driver-for-sql-server)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/abdurrahmanrmzn/PublicTransportLostAndFound.git
```

```bash
cd PublicTransportLostAndFound
```

### 2. Set Up the Database

- Open SQL Server Management Studio.
- Connect to your SQL Server instance.
- Create the database named `LostAndFoundDB`.
- Create the required tables and relationships.

**Database setup instructions:** [ADD DATABASE SCHEMA / SQL SCRIPT LOCATION HERE]

The backend currently uses Windows Integrated Authentication with the local SQL Server Express instance `localhost\SQLEXPRESS`.

If your SQL Server instance is different, update the connection configuration in `backend/config/db.js`.

### 3. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `backend` directory:

```env
JWT_SECRET=your_secure_random_secret
```

Use a strong, unique secret. Never commit your `.env` file.

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 4. Configure the Frontend

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend is available at:

```text
http://localhost:5173
```

## Project Structure

```text
PublicTransportLostAndFound/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   ├── utils/
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## Project Scope and Limitations

- Designed for public transportation services, specifically buses and trains.
- Matching relies on predefined rules and weighted criteria.
- Description matching uses keyword overlap rather than semantic similarity.
- Location matching uses available route and location information rather than GPS coordinates.
- The application is currently configured for local development.

## Future Improvements

- Introduce semantic text matching to improve description comparisons.
- Explore more advanced location-based matching.
- Improve matching weights using real-world feedback and evaluation.
- Introduce additional reporting and analytics capabilities.
- Deploy the application to a production hosting environment.

## License

This project was developed for academic purposes as part of an undergraduate Software Engineering final project.

---

**Developed as an academic Software Engineering project.**

GitHub Repository: https://github.com/abdurrahmanrmzn/PublicTransportLostAndFound
