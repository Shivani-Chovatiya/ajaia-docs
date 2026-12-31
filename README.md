# Ajaia Docs

A lightweight collaborative document editor inspired by Google Docs.

**Live app:** https://ajaia-docs-lerj.onrender.com
(If hosted on Render's free plan, the first load after idle time may take about a minute.)

## Features

- Create, rename, edit, save and reopen documents (with autosave)
- Rich text: bold, italic, underline, two heading levels, bulleted and numbered lists
- Import a `.txt` or `.md` file as a new document
- Share a document with another user
- Separate lists for "My documents" and "Shared with me"
- Data stored in MongoDB

## Test users

`alice`, `bob`, `carol`. No password: choose one under **Signed in as**.

To test sharing:

1. As alice, create a document and type something.
2. Choose bob next to **Share**, then click **Share**.
3. Switch to bob and open it under **Shared with me**.

## Tech stack

| Layer    | Tools                                   |
| -------- | --------------------------------------- |
| Frontend | React, Vite, Tailwind CSS, TipTap       |
| Backend  | Node.js, Express                        |
| Database | MongoDB, Mongoose                       |
| Testing  | Node test runner, mongodb-memory-server |

## Project structure

    client/     React app
    server/     Express API and Mongoose model
    test/       API test
    vite.config.js

## Run locally

You need Node.js 20 or later, and MongoDB (local or Atlas).

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set your connection string:

   MONGODB_URI=your-mongodb-connection-string

3. Start the API: `npm run dev:server`
4. In a second terminal, start the client: `npm run dev:client`
5. Open http://localhost:5173

## Test

    npm test

Checks that other users cannot open an unshared document, that scripts are removed from content, and that only the owner can share. The first run downloads a temporary MongoDB.

## Deployment

One web service serves both the API and the built React app.

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Environment variable: `MONGODB_URI`

## API

All `/api` requests need an `x-user` header.

| Method | Path                  | Purpose                         |
| ------ | --------------------- | ------------------------------- |
| GET    | `/api/users`          | List test users                 |
| GET    | `/api/docs`           | List owned and shared documents |
| POST   | `/api/docs`           | Create a document               |
| POST   | `/api/import`         | Create from `.txt` or `.md`     |
| GET    | `/api/docs/:id`       | Open a document                 |
| PUT    | `/api/docs/:id`       | Save title and content          |
| POST   | `/api/docs/:id/share` | Share (owner only)              |

## Limitations

- Login is mocked, so anyone can act as any user. Do not store private data.
- No real-time editing: if two people edit at once, the last save wins.
- Access cannot be revoked and documents cannot be deleted.
- `.docx` is not supported. Uploads are limited to 500 KB.

## Next steps

Real authentication, save conflict checks, view-only sharing, and `.docx` import.
