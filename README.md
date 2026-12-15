# ALERTIA — standalone healthcare emergency PWA

A mobile-first progressive web application with a Node.js backend and persistent JSON-file database. No wearable or external hardware is required for the core app.

## Run locally

Requirements: Node.js 18 or newer. No npm packages are required.

```bash
npm start
```

Open `http://localhost:3000` on your phone or computer. For phone GPS and browser notifications, browsers generally require HTTPS (or localhost). To access from a phone on the same Wi-Fi, use your computer's LAN IP and serve it behind HTTPS.

## Included functionality

- Home dashboard and responsive navigation
- Smartphone browser geolocation, interactive OpenStreetMap view, explicit location history save
- Safe-zone records (background entry/exit monitoring is not available in ordinary browser mode)
- Medication create/edit/delete, dose taken/missed history, browser notification reminders while the app is open
- Medical ID, QR generation, demo health readings clearly labelled as demo
- Emergency contacts and caregiver roles
- SOS confirmation, GPS attempt, locally persisted event, cancellation record, and phone-call link
- Profile, privacy preferences, appointment collection API, emergency history
- Persistent backend data in `data/alertia.json`

## Important capability and safety limits

This is a functional starter application, not a certified medical device or monitored emergency service. SOS events are saved locally; no SMS, email, caregiver, hospital, or ambulance alert is transmitted. The emergency call link opens the phone dialer and does not place a call automatically. The sample call shortcut is Egypt's ambulance number 123; verify local emergency numbers before relying on it.

Background GPS/geofencing, guaranteed medication alarms when the browser is closed, fall detection, and wearable sensor readings require native mobile capabilities or compatible hardware and are not represented as working here. The health readings on Medical ID are demo values only.

Before public/production use, add user authentication, per-user authorization, HTTPS, database encryption and backups, audit logging, rate limiting, secure secret management, a real SMS/email provider, verified emergency-contact consent, and clinical/privacy review. The included JSON database is suitable for a local demo/single-user deployment only and is not hardened for sensitive production health records.

## API

- `GET /api/health`, `GET /api/data`
- `PUT /api/profile`, `PUT /api/medical`, `PUT /api/settings`
- `GET/POST /api/medications`, `PUT/DELETE /api/medications/:id`
- `GET/POST /api/contacts`, `PUT/DELETE /api/contacts/:id`
- `GET/POST /api/appointments`, `PUT/DELETE /api/appointments/:id`
- `GET/POST /api/safeZones`, `PUT/DELETE /api/safeZones/:id`
- `POST /api/doses`, `POST /api/location`, `POST /api/alerts`
