# Architecture note

## Overview

A React client (Vite, Tailwind, TipTap) talks to an Express REST API, which stores documents in MongoDB through Mongoose. Express also serves the built client, so there is only one service to deploy.

## Priorities and why

- **Reliable editing and saving:** losing work is the worst failure for an editor, so changes autosave, saves run in order and a Save button is available.
- **Access checked on the server:** hiding documents in the UI is not enough. Every document request checks that the user is the owner or has been given access.
- **Sanitized HTML:** shared content could otherwise run scripts in another user's browser.

## Data model

Each document has a title, HTML content, an owner, a `sharedWith` list and timestamps.

## Tradeoffs

- **TipTap instead of a custom editor:** reliable formatting with little code.
- **HTML stored as a string:** simple and keeps formatting, but harder to diff or merge than structured JSON.
- **Mocked users:** shows sharing without spending the timebox on login. It is not secure.
- **Last write wins:** simultaneous edits can overwrite each other.

## Next

Real authentication, save conflict checks, view-only access, revoke and delete, and `.docx` import.
