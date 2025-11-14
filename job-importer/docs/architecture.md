# System Architecture

## High-Level Design

- **`Monorepo`**: /server (API, Queue, Cron) | /client (UI)
- **Flow**:
  1. Cron (`node-cron`) triggers every minute: Fetches from configured feeds (XML/RSS -> JSON).
  2. For each feed: Create import_log entry, parse XML to jobs array.
  3. Enqueue individual "importJob" to BullMQ (batch_size configurable, but individual for scalability).
  4. Workers (concurrency configurable) process: `Upsert job` in MongoDB (new/updated), emit Socket.IO events.
  5. On job events (completed/failed/progress): Update import_log counts.
  6. UI: Next.js dashboard polls/subscribes to Socket.IO for real-time history updates.

## Scalability

- **Queue**: BullMQ with Redis - horizontal scaling via multiple workers.
- **DB**: MongoDB   indexes on job fields.
- **Evolvable**: Services modular; easy to split to microservices (e.g., separate fetcher service).
- **Config**: .env for batch_size (fetch limit), concurrency, retry_attempts (3 w/ backoff).

## Visual

```mermaid
graph TD
    A[Cron Scheduler] --> B[Fetch Service]
    B --> C[BullMQ Queue]
    C --> D[Workers]
    D --> E[MongoDB]
    D --> F[Import Logs]
    F --> G[Socket.IO]
    E --> G
    G --> H[Next.js UI]
```

## Decisions

- XML Parse: `xml2js` for simplicity/reliability.
- History: Per-feed runs for granularity.
- Real-time: Socket.IO for live updates without polling.
- Retry: BullMQ built-in exponential backoff.
