# Scalable Job Importer System

## Overview

A scalable system to import jobs from external XML/RSS APIs, process via Redis BullMQ queue, store in MongoDB, and view history in Next.js UI with real-time updates.

## Setup

1. Clone repo.
2. Set up `.env` in `/server` and `/client` as per `.env.example`.
3. Install dependencies:
   - `cd server && npm install` (install server dependencies)
   - `cd ../client && npm install` (install client dependencies)
4. Start MongoDB and Redis (local or cloud).
5. Run server: `cd server && npm start` (start the backend server)
6. Run client: `cd ../client && npm run dev` (start the frontend development server)
7. Cron auto-runs every minute via server (scheduled job processing).

## Architecture

See [architecture documentation](file:///c:/Knovator/job-importer/docs/architecture.md)

## Tech Stack

- **Backend**:
  - Node.js (JavaScript runtime environment)
  - Express (web application framework)
  - Mongoose (MongoDB object modeling tool)
  - BullMQ (queue system for job processing)
  - Redis (in-memory data structure store)
  - `node-cron` (Node.js task scheduler library)
  - Socket.IO (real-time bidirectional event-based communication)
  -`xml2js` (XML to JavaScript object converter)
- **Frontend**:
  - Next.js (React framework for production apps)
  - Socket.IO-client (client-side real-time communication)
- **Database**:
  - MongoDB (document-oriented NoSQL database)
