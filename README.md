# 🎓 School Management API

Node.js + Express + MySQL REST API to add and list schools sorted by proximity.

---

## 📁 Project Structure

```
school-management-api/
├── src/
│   ├── config/
│   │   └── database.js          # MySQL pool + auto table creation
│   ├── controllers/
│   │   └── schoolController.js  # addSchool & listSchools logic
│   ├── middleware/
│   │   └── validators.js        # express-validator rules
│   ├── routes/
│   │   └── schoolRoutes.js      # Route definitions
│   └── index.js                 # App entry point
├── School_Management_API.postman_collection.json
├── .env.example
└── package.json
```

---

## 🚀 Deploy on Render (Free Tier)

### Step 1 — Set up a free MySQL database

Use one of these free MySQL providers:

| Provider | Free Tier | Link |
|---|---|---|
| **Aiven** | 5 GB free | https://aiven.io |
| **PlanetScale** | 5 GB free | https://planetscale.com |
| **Railway** | $5 credit | https://railway.app |

> The app auto-creates the `schools` table on first start — no manual SQL needed.

### Step 2 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/school-management-api.git
git push -u origin main
```

### Step 3 — Create a Render Web Service

1. Go to https://render.com → **New → Web Service**
2. Connect your GitHub repo
3. Configure:

| Setting | Value |
|---|---|
| **Environment** | Node |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | Free |

### Step 4 — Add Environment Variables on Render

In your Render service → **Environment** tab, add:

```
DB_HOST       = your-mysql-host
DB_PORT       = 3306
DB_USER       = your-db-user
DB_PASSWORD   = your-db-password
DB_NAME       = school_management
DB_SSL        = true
NODE_ENV      = production
```

Your API will be live at: `https://your-app-name.onrender.com`

---

## 🛠️ Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy and fill in env vars
cp .env.example .env

# 3. Start dev server (auto-restarts on changes)
npm run dev
```

---

## 📌 API Reference

### Base URL
- **Local:** `http://localhost:3000`
- **Render:** `https://your-app.onrender.com`

---

### `POST /addSchool`

Add a new school to the database.

**Request Body** (`application/json`)
```json
{
  "name":      "Delhi Public School",
  "address":   "Sector 45, Gurugram, Haryana 122003",
  "latitude":  28.4089,
  "longitude": 77.0711
}
```

**Validation Rules**
| Field | Type | Rules |
|---|---|---|
| name | string | required, 2–255 chars |
| address | string | required, 5–500 chars |
| latitude | float | required, -90 to 90 |
| longitude | float | required, -180 to 180 |

**Response — 201 Created**
```json
{
  "success": true,
  "message": "School added successfully",
  "data": {
    "id": 1,
    "name": "Delhi Public School",
    "address": "Sector 45, Gurugram, Haryana 122003",
    "latitude": 28.4089,
    "longitude": 77.0711
  }
}
```

**Response — 400 Validation Error**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "name", "message": "Name is required" }
  ]
}
```

---

### `GET /listSchools`

Returns all schools sorted by distance from the user's location (nearest first).

**Query Parameters**
| Param | Type | Required | Example |
|---|---|---|---|
| latitude | float | ✅ | `28.6139` |
| longitude | float | ✅ | `77.2090` |

**Example Request**
```
GET /listSchools?latitude=28.6139&longitude=77.2090
```

**Response — 200 OK**
```json
{
  "success": true,
  "message": "Schools retrieved and sorted by proximity",
  "userLocation": { "latitude": 28.6139, "longitude": 77.209 },
  "count": 2,
  "data": [
    {
      "id": 2,
      "name": "Modern School",
      "address": "Barakhamba Road, New Delhi",
      "latitude": 28.6315,
      "longitude": 77.2167,
      "distance_km": 2.14
    },
    {
      "id": 1,
      "name": "Delhi Public School",
      "address": "Sector 45, Gurugram, Haryana 122003",
      "latitude": 28.4089,
      "longitude": 77.0711,
      "distance_km": 24.89
    }
  ]
}
```

---

## 🧮 Distance Calculation

Uses the **Haversine formula** — computes the great-circle distance between two points on Earth given their lat/lon coordinates. Accurate for distances up to thousands of kilometres.

---

## 🗄️ Database Schema

```sql
CREATE TABLE IF NOT EXISTS schools (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255)  NOT NULL,
  address     VARCHAR(500)  NOT NULL,
  latitude    FLOAT(10, 6)  NOT NULL,
  longitude   FLOAT(10, 6)  NOT NULL,
  created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);
```

> ✅ The table is created automatically when the server starts — no manual migration required.

---

## 🧪 Postman Collection

Import `School_Management_API.postman_collection.json` into Postman.

1. Open Postman → **Import**
2. Select the JSON file
3. Update the `baseUrl` collection variable to your Render URL
4. Run the requests in order: Health Check → Add Schools → List Schools
