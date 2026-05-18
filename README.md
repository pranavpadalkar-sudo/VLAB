# VIRTUAL-LAB

VIRTUAL-LAB is an interactive collaborative physics sandbox designed to help students understand engineering and physics concepts through experimentation instead of static videos or textbooks.

Users can build simulations, apply forces, change gravity, observe motion, and analyze physical behavior in real time.

## Features

### Physics Sandbox
- Drag and drop objects
- Create rectangles, circles, polygons, and ground bodies
- Adjustable gravity
- Change mass, density, friction, restitution
- Apply forces to objects
- Pause / resume simulations

### Physics Analytics
- Velocity tracking
- Acceleration tracking
- Kinetic energy visualization
- Object motion graphs

### Authentication
- User registration
- Login system using JWT
- Protected routes

### Experiment Persistence
- Save experiments
- Load experiments
- Delete experiments
- MongoDB storage

### Upcoming
- Multiplayer rooms
- Shared simulations
- Experiment library
- Classroom features
- AI assistant
- Collaborative labs

---

## Tech Stack

Frontend:
- React.js
- TailwindCSS
- Matter.js
- Recharts

Backend:
- Node.js
- Express.js
- MongoDB
- JWT Authentication
- Socket.io (planned)

Deployment:
- Vercel
- Render
- MongoDB Atlas

---

## Installation

Clone repository:

```bash
git clone YOUR_REPO_URL
cd VIRTUAL-LAB

Install frontend dependencies:

npm install

Install backend dependencies:

cd server
npm install


Environment Variables

Create .env inside server/

PORT=5000
MONGODB_URI=
JWT_SECRET=
CLIENT_URL=
Run Locally

Frontend:

npm run dev

Backend:

cd server
npm run dev

Frontend:

http://localhost:5173

Backend:

http://localhost:5000
