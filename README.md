# Settings Management System
A full-stack application for managing JSON configuration settings.

## Tech Stack
- **Frontend**: React + Typescript
- **Backend**: Node.js + Express + Typescript
- **Database**: PostgreSQL
- **Deployment**: Docker + Docker Compose

## Prerequisites
- Docker Desktop

## Setup Instructions
### 1. Clone the repository
```bash
git clone https://github.com/sey23-code/settings-management-system.git
cd settings-management-system
```

### 2. Start the application
```bash
docker compose up --build
```

This will:
- Build and start the PostgreSQL database
- Build and start the backend API on port 9000
- Build and start the frontend UI on port 3000


### 3. Access the application
Open your browser and navigate to:
```
http://localhost:3000
```
You should now be able to view existing settings, create new settings, update existing settings, or delete previous settings.

## Stopping the Application
```bash
docker compose down
```
Simple Summary: Open Docker Desktop, run docker compose up --build, then open http://localhost:3000 in your browser.