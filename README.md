# sensAI

AI-Assisted Learning and Student Independence System

sensAI is a comprehensive backend core service built with NestJS, TypeScript, MySQL, and TypeORM. It is designed to foster student independence, effective task planning, focus tracking, intelligent assessment generation, and AI-guided learning conversations without bypassing core cognitive effort.

---

## Architecture & Core Modules

- **Authentication (`/auth`)**: JWT-based authentication and user role management (`learner`, `educator`, `admin`).
- **Users (`/users`)**: User profile management and account operations.
- **Planner (`/planner`)**: Task management, schedules, and student commitments.
- **Assessments (`/assessments`)**: Topic-based assessment generation, grading, and independent mastery tracking.
- **Focus (`/focus`)**: Focus session monitoring, distraction logging, and adaptive interventions.
- **Conversations (`/conversations`)**: Interactive AI-driven tutoring sessions with hint counting and direct-answer prevention tracking.
- **Learning Progress (`/learning-progress`)**: Mastery level tracking, independent success counting, and hint utilization analytics.
- **LLM Service (`/llm`)**: Integration layer with Groq API models for intelligent tutoring and pedagogical assistance.

---

## Prerequisites

- Node.js (v18.x or higher)
- npm (v9.x or higher)
- MySQL Server (v8.0 or higher)

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/sensai.git
cd sensai/sensai-core
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the `sensai-core` directory based on the provided `.env.example`:

```bash
cp .env.example .env
```

Update the `.env` file with your local database credentials, JWT secret, and Groq API key:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=sensai_db
JWT_SECRET=your_jwt_secret_key
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
```

---

## Database Setup

sensAI supports both a direct SQL initialization script and TypeORM migrations.

### Method A: Direct SQL Setup (Recommended for Quick Setup)

1. Connect to your MySQL server:
   ```bash
   mysql -u root -p
   ```
2. Execute the provided schema script located in `sensai-core/database/schema.sql`:
   ```sql
   SOURCE database/schema.sql;
   ```
   Alternatively, you can run:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

### Method B: TypeORM Migrations

If you prefer using TypeORM migrations, ensure your database `sensai_db` exists, then run:

```bash
npm run migration:run
```

To generate a new migration after modifying entities:

```bash
npm run migration:generate -- -d src/database/data-source.ts src/migrations/MigrationName
```

---

## Running the Application

### Development Mode (Watch Mode)

```bash
npm run start:dev
```

### Production Mode

```bash
npm run build
```

```bash
npm run start:prod
```

The application will start on `http://localhost:3000` (or your configured `PORT`).

---

## Testing

sensAI includes unit and end-to-end (E2E) test suites.

### Run Unit Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Run E2E Tests

```bash
npm run test:e2e
```

### Test Coverage

```bash
npm run test:cov
```

---

## License

UNLICENSED
