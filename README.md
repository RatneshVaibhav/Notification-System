# Notification System

A Node.js notification service that accepts notification requests over HTTP, stores them in MongoDB, and queues delivery work through BullMQ backed by Redis. The current active delivery path sends email through Gmail using Nodemailer. SMS and WhatsApp delivery code is present as commented worker code, so the project is already shaped for multi-channel notifications even though only email is currently active.

## What This Project Does

At a high level, the app separates notification intake from notification delivery:

1. A client sends a notification request to the Express API.
2. The API validates the required fields.
3. The notification is saved in MongoDB.
4. A BullMQ job is added to Redis.
5. A background worker consumes the job and sends the notification email.

This design keeps the API fast. The request does not wait for the email provider to finish sending; it only waits until the notification has been saved and queued.

## Tech Stack

- **Node.js** with ES modules
- **Express** for the HTTP API
- **MongoDB** with Mongoose for storing notification records
- **Redis** as the BullMQ backing store
- **BullMQ** for background jobs
- **Nodemailer** for email delivery
- **Twilio** dependency included for SMS support
- **dotenv** for environment configuration

## Project Structure

```text
notificationSystem/
|-- src/
|   |-- config/
|   |   |-- db.js                  # MongoDB connection setup
|   |   `-- redis.js               # Redis/BullMQ connection setup
|   |-- controllers/
|   |   `-- notify.controller.js   # Handles notification creation and queueing
|   |-- models/
|   |   `-- notification.model.js  # Mongoose notification schema
|   |-- routes/
|   |   |-- notify.route.js        # Active /notify route
|   |   `-- notification.route.js  # Incomplete/unused route file
|   |-- workers/
|   |   `-- notification.worker.js # BullMQ worker for notification delivery
|   `-- server.js                  # Express app startup
|-- .env.example                   # Environment variable template
|-- package.json
`-- package-lock.json
```

## Prerequisites

Before running the project, make sure these services are available:

- Node.js
- npm
- MongoDB instance
- Redis server running on `127.0.0.1:6379`
- Gmail account with an app password if you want email sending to work

## Environment Variables

Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

The project expects these values:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/notification-system
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

SENDER_GMAIL=your-email@gmail.com
GOOGLE_APP_PASSWORD=your-google-app-password

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_BUSINESS_ACCOUNT_ID=
```

Important: `src/config/redis.js` currently uses hard-coded Redis settings:

```js
host: "127.0.0.1",
port: 6379
```

So `REDIS_HOST` and `REDIS_PORT` exist in `.env.example`, but they are not currently read by the Redis config file.

## Installation

Install dependencies from inside the project directory:

```bash
cd notificationSystem
npm install
```

## Running The App

There is no `start` or `dev` script defined in `package.json` yet. You can run the server directly:

```bash
node src/server.js
```

Or run it with Nodemon:

```bash
npx nodemon src/server.js
```

When startup succeeds, you should see logs similar to:

```text
MongoDB connected successfully
Server listening on http://localhost:3000
```

The worker is imported inside `src/server.js`, so the API server and BullMQ worker start in the same Node.js process.

## API Reference

### Create Notification

```http
POST /api/notify
Content-Type: application/json
```

Request body:

```json
{
  "userId": "665f0b8d5b5d5f001234abcd",
  "title": "Welcome",
  "message": "Thanks for signing up!",
  "type": "info",
  "emailId": "user@example.com",
  "phone": "919999999999",
  "socketId": "socket-id-if-available"
}
```

Required fields:

- `userId`
- `title`
- `message`
- `type`
- At least one delivery target: `emailId`, `phone`, or `socketId`

Successful response:

```json
{
  "status": "job queued"
}
```

Possible validation errors:

```json
{
  "message": "Any one notification channel required"
}
```

```json
{
  "message": "All notification fields required"
}
```

## Data Model

Notifications are stored using the `Notifications` Mongoose model.

Fields:

- `userId`: MongoDB ObjectId, required
- `emailId`: email recipient
- `phone`: phone number
- `socketId`: socket recipient identifier
- `title`: notification title, required
- `message`: notification body, required
- `type`: notification type, required
- `channels`: array of notification channels
- `createdAt` and `updatedAt`: added automatically by Mongoose timestamps

The controller currently stores `channels` as:

```js
["socket", "email", "sms"]
```

This happens regardless of which delivery targets were provided in the request.

## How The Queue Works

The controller creates a BullMQ queue named `notificationQueue` and adds a job named `sendNotification`.

The worker listens to the same queue:

```js
new Worker("notificationQueue", async (job) => {
  // send email
});
```

The active worker builds a Gmail transporter from:

- `SENDER_GMAIL`
- `GOOGLE_APP_PASSWORD`

Then it sends:

- `to`: `job.data.emailId`
- `subject`: `job.data.title`
- `text`: `job.data.message`

## Current Implementation Notes

- Only `POST /api/notify` is actively mounted.
- `src/routes/notification.route.js` is incomplete and not imported by the server.
- Email sending is active.
- SMS sending through Twilio is present but commented out.
- WhatsApp sending through the Meta Graph API is present but commented out.
- The API saves the notification before enqueueing the job. If enqueueing fails, the database record may still exist.
- The queue worker starts in the same process as the Express server.
- No automated tests are currently configured. The `npm test` script is still the default placeholder.

## Example Flow

Send a notification:

```bash
curl -X POST http://localhost:3000/api/notify \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "665f0b8d5b5d5f001234abcd",
    "title": "Order update",
    "message": "Your order has been shipped.",
    "type": "order",
    "emailId": "user@example.com"
  }'
```

Expected result:

```json
{
  "status": "job queued"
}
```

After that:

1. A notification document is created in MongoDB.
2. A job is pushed to Redis through BullMQ.
3. The worker consumes the job.
4. Nodemailer sends the email.

## Suggested Next Improvements

- Add `start` and `dev` scripts to `package.json`.
- Move Redis host and port into environment variables.
- Create separate workers or channel-specific logic for email, SMS, WhatsApp, and socket delivery.
- Store only the channels that were actually requested.
- Add a health check route such as `GET /`.
- Add tests for validation, database persistence, and queue creation.
- Decide whether the worker should run in the API process or as a separate process.
