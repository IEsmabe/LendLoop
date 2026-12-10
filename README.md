# LendLoop

A web-based student-to-student borrowing and lending platform for the Ateneo de Naga University (ADNU) community. LendLoop helps students discover items shared by other students, submit borrowing requests, and manage lending activities in one place.

## Deployed Application

- **Frontend:** https://lend-loop-nu.vercel.app
- **Backend API:** https://lendloop-backend.onrender.com
- **API health check:** https://lendloop-backend.onrender.com/

Open the frontend link to use the deployed application. The backend URL is the API server; opening its root address should return a JSON response indicating that the API is running. API endpoints are not intended to be browsed as regular web pages.

> The deployed application depends on the frontend and backend deployments being correctly configured to communicate with each other, and on the backend having access to the MongoDB database.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, JavaScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Deployment | Vercel (frontend), Render (backend) |

## Main Features

- ADNU student account registration and login
- Browse and search listed items
- Create item listings
- Submit and manage borrowing requests
- Borrower and lender activity tracking
- Student-to-student messaging
- Notifications
- Student reports
- Credit score and rewards sections

Feature availability may depend on the current deployment and configuration. Only demonstrate workflows that have been tested successfully.

## Repository Structure

```text
LendLoop/
├── docs/       # Project documentation
├── frontend/   # React + Vite client application
└── server/     # Express API and MongoDB integration
```

The project keeps the frontend and backend in separate folders. The `frontend/` folder contains the user interface, while `server/` contains API routes, controllers, middleware, models, services, and database configuration.

## Requirements

Install the following before running the project locally:

- [Node.js](https://nodejs.org/) (use a current LTS version; npm is included)
- npm
- A MongoDB database, such as a MongoDB Atlas cluster
- Git (recommended)

## Local Development Setup

### 1. Clone the repository

```bash
git clone https://github.com/IEsmabe/LendLoop.git
cd LendLoop
```

### 2. Configure and run the backend

Open a terminal in the repository root, then:

```bash
cd server
npm install
```

Create a file named `.env` inside the `server/` folder. Add the following variables and replace the example values with your own:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```

- `MONGO_URI`: MongoDB connection string for your development database.
- `JWT_SECRET`: A long, private random value used to sign authentication tokens.
- `CLIENT_URL`: The frontend origin allowed by the backend's CORS configuration.
- `PORT`: Local API port. The server defaults to `5000` if this is not set.

Start the backend:

```bash
npm run dev
```

The API should be available at http://localhost:5000. Keep this terminal running.

### 3. Configure and run the frontend

Open a **second terminal** at the repository root:

```bash
cd frontend
npm install
npm run dev
```

For local development, Vite proxies `/api` requests to `http://localhost:5000`, so no frontend environment file is required when using the default local setup.

Open the local frontend address printed by Vite, normally:

http://localhost:5173

### 4. Build the frontend

To check that the frontend can be built for production:

```bash
cd frontend
npm run build
```

The generated production files are placed in `frontend/dist/`.

## Deployment Configuration

### Frontend — Vercel

The frontend is deployed on Vercel.

- **Project root directory:** `frontend`
- **Install command:** `npm install`
- **Build command:** `npm run build`
- **Output directory:** `dist`

Set the Vercel environment variable below for the Production environment (and Preview if needed):

```env
VITE_API_URL=https://lendloop-backend.onrender.com
```

After changing environment variables, trigger a new deployment so the frontend build uses the updated value.

### Backend — Render

The backend is deployed on Render.

- **Root directory:** `server`
- **Build command:** `npm install`
- **Start command:** `npm start`

Configure these environment variables in the Render service settings:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=https://lend-loop-nu.vercel.app
EMAIL_USER=your_gmail_address@gmail.com
EMAIL_PASSWORD=your_16_character_gmail_app_password
```

Email verification uses Gmail SMTP through Nodemailer. Enable 2-Step Verification on the sender Google account and create a Google App Password; use that App Password as `EMAIL_PASSWORD`, not your normal Gmail sign-in password. Set these values in Render Environment settings, then redeploy the backend. `CLIENT_URL` must be the deployed frontend origin so verification links open the LendLoop verification page. Keep sender credentials private and never commit them.

Render provides the `PORT` value for the running service, so the application uses that value automatically.

The MongoDB Atlas network access settings must allow the deployed backend to connect. Use an appropriate secure network-access configuration; do not expose database credentials.

## Security Notes

- Never commit `.env` files, database connection strings, JWT secrets, passwords, or other credentials.
- Keep real secrets in your local environment files or the hosting provider's environment-variable settings.
- Do not place backend secrets in frontend environment variables. Variables prefixed with `VITE_` are exposed to the browser bundle.
- Do not use real student credentials or personal information in screenshots or demonstrations.

## Troubleshooting

- **Frontend cannot connect to the API:** Confirm that the backend is running and that `VITE_API_URL` is set correctly for the deployed frontend. Rebuild/redeploy the frontend after changing it.
- **CORS error:** Check that the backend's `CLIENT_URL` exactly matches the frontend origin, including the protocol.
- **MongoDB connection error:** Check `MONGO_URI`, the database credentials, and MongoDB Atlas Network Access settings.
- **Local API does not start:** Confirm that the backend `.env` file exists in `server/` and includes `MONGO_URI` and `JWT_SECRET`.
- **Render service is waking up:** A free service may take a short time to respond after being idle. Retry the request after it starts.

## Contributors

Developed as an Integrative Programming 2 group project.

For questions, bug reports, or proposed improvements, please use the repository's GitHub Issues.

---

**Repository:** https://github.com/IEsmabe/LendLoop
