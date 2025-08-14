# BE-CageMay

Backend service for ChatBot using Gemini AI with NestJS, TypeORM, and Firebase Authentication.

## Prerequisites

- Node.js (v18 or higher)
- MySQL Database
- Firebase Project (for authentication)
- Google Cloud Project (for Gemini AI)

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone [repository-url]
   cd be-cagemay
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory with the following variables:
   ```
   .env.example
   ```

4. **Setup Firebase Authentication**
   - Place your Firebase service account key in `src/firebase/serviceAccountKey.json`
   - Make sure the file is properly secured and not committed to version control

5. **Database Migration**
```bash
# Run generata migration
npm run migration:generate --name=YourMigrationName

# Run database migrations
npm run migration:run
```

## Running the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## Available Scripts

- `npm run build` - Build the application
- `npm run format` - Format code using Prettier
- `npm start` - Start the application
- `npm run start:dev` - Start in development mode with watch
- `npm run start:debug` - Start in debug mode
- `npm run start:prod` - Start in production mode
- `npm run lint` - Run ESLint
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:cov` - Generate test coverage
- `npm run test:e2e` - Run end-to-end tests
- `npm run migration:run` - Run database migrations
- `npm run migration:revert` - Revert last database migration


## Authentication

This project uses Firebase Authentication. All API endpoints are protected by the Firebase authentication middleware. Make sure to include the Firebase ID token in the Authorization header:

```
Authorization: Bearer [firebase-id-token]
```

## Contributing

Please read our contribution guidelines before submitting pull requests.

## License

[UNLICENSED]