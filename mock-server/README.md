# CRSM Mock Server

Lightweight development API — no MongoDB, no Firebase, no credentials needed.
Runs the full frontend against realistic in-memory data.

## Quick start

```bash
cd mock-server

# Install (bypass proxy if needed)
env -u HTTPS_PROXY -u HTTP_PROXY -u http_proxy -u https_proxy -u ALL_PROXY npm install

# Run
npm start
# or for auto-reload
npm run dev
```

## Ports

| Service | Port | URL |
|---------|------|-----|
| Main API | 3000 | http://localhost:3000 |
| Email API | 3001 | http://localhost:3001 |

## Test credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@crsm.in | admin123 |
| User | priya@example.com | user123 |
| User | rahul@example.com | user123 |

## Mock data

| Resource | Count |
|---------|-------|
| Cars | 6 (Toyota Fortuner, Honda City, Maruti Swift, Audi Q5, Kia Seltos, Hyundai Creta) |
| Users | 3 (1 admin + 2 regular) |
| Orders | 5 (Pending, Confirmed, Completed, Cancelled states) |

## Run with frontend

```bash
# Terminal 1
cd mock-server && npm start

# Terminal 2
cd client/Client && npm run dev
```

Frontend `.env.local` already points to `http://localhost:3000` — no changes needed.

## Notes

- Data resets on every server restart (in-memory only).
- Car images use real CDN URLs from carwale.com (may be slow to load).
- JWT tokens are signed with `crsm-mock-dev-secret-2024`.
- File uploads (car images via Firebase) will silently skip in mock mode — the car is saved without images.
