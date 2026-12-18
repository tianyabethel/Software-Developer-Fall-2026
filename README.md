# IDX Exchange Property Search Application

## Project Overview

This project is a property search application developed as part of the IDX Exchange Software Developer Internship.

The application provides a React frontend and a Node.js/Express backend connected to a MySQL database. Users can search property listings, apply filters, navigate paginated results, view property details, and retrieve open-house information.

## Technology Stack

### Frontend
- React 19.3.1
- React DOM 19.3.1
- Vite 8.3.4
- JavaScript
- PropTypes 15.8.1
- Vitest 5.0.5
- React Testing Library 16.3.3

### Backend
- Node.js
- Express 5.2.1
- MySQL
- mysql2 3.24.5
- dotenv 18.0.4
- Jest
- Supertest

## Application Features

- Property listing search
- Filtering by city, ZIP code, price, bedrooms, and bathrooms
- Pagination
- Property detail pages
- Property photo display
- Open-house information
- Property sorting
- API error handling
- Responsive frontend components

## Project Structure

```text
.
├── backend/
│   ├── database/
│   │   └── indexes.sql
│   ├── routes/
│   │   └── properties.js
│   ├── tests/
│   │   └── properties.test.js
│   ├── db.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── test/
│   │   └── utils/
│   └── package.json
│
├── .github/
│   └── pull_request_template.md
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Docker Desktop
- MySQL database
- Git

### 1. Start the MySQL database

From the project root:

```bash
docker compose up -d
```

Confirm that the database container is running before starting the backend.

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` with the following variables:

```env
DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=your_database_name
PORT=5000
```

Replace the example values with your actual database configuration. Never commit credentials.

### 3. Start the backend

From the `backend/` directory:

```bash
npm run dev
```

The backend uses port 5000 by default unless another port is configured.

### 4. Start the frontend

Open a second terminal:

```bash
cd ~/software-developer-cleanup/frontend
npm install
npm run dev
```

Open the local URL printed by Vite in your terminal.

## API Documentation

The backend exposes the following endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks API and database connectivity |
| GET | `/api/properties` | Searches property listings |
| GET | `/api/properties/:id` | Retrieves a property by listing ID |
| GET | `/api/properties/:id/openhouses` | Retrieves open houses for a property |

### Property Search

Example request:

```http
GET /api/properties?city=Irvine&minPrice=500000&beds=3&limit=10&offset=0
```

Supported search parameters include:

- `city`
- `zipcode`
- `minPrice`
- `maxPrice`
- `beds`
- `baths`
- `limit`
- `offset`
- `sortBy`
- `sortOrder`

Pagination defaults to 20 results per page, with a maximum limit of 100.

Sorting uses validated fields and sort directions.

### Property Details

```http
GET /api/properties/PROPERTY_ID
```

Returns the property associated with the supplied listing ID.

### Open Houses

```http
GET /api/properties/PROPERTY_ID/openhouses
```

Returns open-house records associated with the selected property.

## Database

The application uses MySQL with the following primary data tables:

- `rets_property` — property listing information.
- `rets_openhouse` — open-house information associated with property listings.

The backend uses parameterized SQL queries to retrieve records and validate user-supplied filters.

### Database Indexes

The project includes indexes to support property sorting and open-house queries:

- `idx_property_on_market_date` on `rets_property(OnMarketDate)`
- `idx_property_lot_size` on `rets_property(LotSizeSquareFeet)`
- `idx_openhouse_listing_date_time` on `rets_openhouse(L_ListingID, OpenHouseDate, OH_StartTime)`

The index definitions are maintained in `backend/database/indexes.sql`.

## Testing

### Backend Tests

Backend route tests are located in:

```text
backend/tests/
```

Run the backend tests:

```bash
cd backend
npm test
```

Run backend test coverage:

```bash
npm run coverage
```

The backend tests use Jest and Supertest, with the database pool mocked during route testing.

### Frontend Tests

Frontend component and API tests are located alongside the source files.

Run the frontend tests:

```bash
cd frontend
npm test -- --run
```

### Frontend Linting and Build

```bash
cd frontend
npm run lint
npm run build
```

## Git Workflow

Development work is organized using feature branches based on `develop`.

Feature branches are merged into `develop` after implementation and testing. Pull requests use the template in `.github/pull_request_template.md`.

Commit messages follow conventional commit conventions.

## Known Issues and Future Improvements

- The latest property and open-house data refresh depends on access to the provided FTP source.
- Property photo availability depends on the validity and accessibility of the stored image URLs.
- Additional frontend coverage reporting can be configured.
- Further improvements could include additional integration tests, accessibility enhancements, and more detailed API documentation.

## Security

- Keep database credentials in environment variables.
- Do not commit `.env` files or other secrets.
- Use parameterized SQL queries for database operations.

