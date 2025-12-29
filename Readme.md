# TimeTracker Task Sync Scheduler

A lightweight, serverless scheduling service built to synchronize task data for the TimeTracker system.

## Overview

This project is a dedicated background scheduler and sync service responsible for periodically running task synchronization jobs.

Built on Hono and Cloudflare Workers, the service runs efficiently as a serverless cron-style worker without requiring a traditional backend server.

The architecture emphasizes clarity, separation of responsibilities, and easy extensibility.

## Tech Stack

- **TypeScript**

- **Hono**

- **Cloudflare Workers**

- **Wrangler**

## Project Scope

This repository is intentionally focused: Not a full backend / Not a job queue / Not a workflow engine

It provides a clean, minimal scheduler layer that can evolve alongside the TimeTracker ecosystem.