# Barber Appointment Management System - Setup & Deployment Guide

## TABLE OF CONTENTS
1. [Project Setup](#project-setup)
2. [Backend Setup](#backend-setup)
3. [Frontend Setup](#frontend-setup)
4. [Database Setup](#database-setup)
5. [Development](#development)
6. [Testing](#testing)
7. [Deployment](#deployment)
8. [Troubleshooting](#troubleshooting)

---

## PROJECT SETUP

### Prerequisites

**Required Software:**
```bash
# Node.js & npm
node --version  # v16.0 or higher
npm --version   # v8.0 or higher

# MySQL
mysql --version # 8.0 or higher

# Git
git --version   # Any recent version

# Optional: Docker
docker --version
docker-compose --version
```

### Initial Setup

```bash
# Clone repositories
git clone https://github.com/your-org/barber-backend.git
git clone https://github.com/your-org/barber-frontend.git

# Create project directory structure
mkdir barber-appointment-system
cd barber-appointment-system
mkdir backend frontend shared_docs

# Move cloned repos
mv barber-backend/* backend/
mv barber-frontend/* frontend/
```

---

## BACKEND SETUP

### Step 1: Install Dependencies

```bash
cd backend
npm install

# Key packages to install:
npm install express sequelize mysql2 dotenv bcryptjs jsonwebtoken joi express-validator winston cors helmet
npm install --save-dev nodemon jest supertest
```

### Step 2: Environment Configuration

```bash
# Create .env file
cp .env.example .env

# Edit .env with your settings
```

**Sample .env:**
```env
# Server
NODE_ENV=development
PORT=5000
APP_NAME=Barber Appointment System

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=barber_management_db
DB_USER=root
DB_PASSWORD=your_db_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=1h
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRE=7d

# Email (Gmail example)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@barber.com

# SMS (Twilio example)
SMS_PROVIDER=twilio
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Payment (Stripe example)
PAYMENT_PROVIDER=stripe
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PUBLIC_KEY=pk_test_xxx

# AWS S3 (for file uploads)
AWS_REGION=ap-southeast-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=barber-uploads

# Logging
LOG_LEVEL=debug
LOG_FILE=logs/app.log

# URLs
API_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:3001
```

### Step 3: Project Structure Setup

```bash
# Create folders if not exists
mkdir -p src/{models,controllers,routes,middlewares,services,validators,utils,config,seeders,migrations}
mkdir -p logs
mkdir -p tests/{unit,integration}

# Create main app file
cat > src/app.js << 'EOF'
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const errorHandler = require('./middlewares/errorHandler');
const routes = require('./routes');

const app = express();

// Security
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') }));

// Logging
app.use(morgan('combined'));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});

// API Routes
app.use('/api/v1', routes);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        status: 404,
        message: 'Endpoint not found'
    });
});

// Error Handler
app.use(errorHandler);

module.exports = app;
EOF

# Create entry point
cat > server.js << 'EOF'
const dotenv = require('dotenv');
dotenv.config();

const app = require('./src/app');
const { sequelize } = require('./src/config/database');

const PORT = process.env.PORT || 5000;

sequelize.authenticate()
    .then(() => {
        console.log('✓ Database connected');
        
        app.listen(PORT, () => {
            console.log(`\n✓ Server running on http://localhost:${PORT}`);
            console.log(`✓ API documentation: http://localhost:${PORT}/api/docs`);
            console.log(`✓ Health check: http://localhost:${PORT}/health\n`);
        });
    })
    .catch(err => {
        console.error('✗ Database connection failed:', err);
        process.exit(1);
    });
EOF
```

### Step 4: Database Configuration

```bash
# Create database config file
cat > src/config/database.js << 'EOF'
const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        timestamps: true
    }
);

module.exports = { sequelize };
EOF
```

### Step 5: Database Migration

```bash
# Create database and tables
mysql -u root -p < ../shared_docs/03_DATABASE_SETUP.sql

# Or if using sequelize migrations
npm run migrate
```

### Step 6: Package.json Scripts

```json
{
    "scripts": {
        "start": "node server.js",
        "dev": "nodemon server.js",
        "migrate": "sequelize-cli db:migrate",
        "seed": "sequelize-cli db:seed:all",
        "test": "jest --coverage",
        "test:watch": "jest --watch",
        "lint": "eslint src/**/*.js",
        "build": "echo 'No build needed for Node.js'"
    }
}
```

### Step 7: Run Development Server

```bash
npm run dev

# Expected output:
# ✓ Database connected
# ✓ Server running on http://localhost:5000
```

---

## FRONTEND SETUP

### Step 1: Install Dependencies

```bash
cd frontend

# Using npm
npm create vite@latest . -- --template react

# Install packages
npm install

# Key packages
npm install axios redux react-redux @reduxjs/toolkit react-router-dom tailwindcss postcss autoprefixer
npm install --save-dev eslint prettier
```

### Step 2: Environment Configuration

```bash
# Create .env files
cp .env.example .env.development
cp .env.example .env.production

# Edit .env.development
```

**Sample .env.development:**
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_ENV=development
VITE_APP_NAME=Barber Appointment System (Dev)
VITE_LOG_LEVEL=debug
```

**Sample .env.production:**
```env
VITE_API_URL=https://api.barber-appointment.com/api/v1
VITE_ENV=production
VITE_APP_NAME=Barber Appointment System
VITE_LOG_LEVEL=error
```

### Step 3: Project Structure Setup

```bash
# Create folder structure
mkdir -p src/{components,pages,services,redux,utils,hooks,styles,assets}
mkdir -p public/images

# Create basic structure
cat > src/main.jsx << 'EOF'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
EOF
```

### Step 4: Setup Tailwind CSS

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Configure tailwind.config.js
cat > tailwind.config.js << 'EOF'
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
EOF

# Add to src/styles/index.css
cat >> src/styles/index.css << 'EOF'
@tailwind base;
@tailwind components;
@tailwind utilities;
EOF
```

### Step 5: Setup API Service

```bash
# Create API service
cat > src/services/api.js << 'EOF'
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    }
});

// Request interceptor for JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Handle token expiry
            localStorage.removeItem('accessToken');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
EOF
```

### Step 6: Run Development Server

```bash
npm run dev

# Expected output:
# VITE v4.x.x ready in xxx ms
# ➜ Local: http://localhost:5173/
```

---

## DATABASE SETUP

### Option 1: MySQL Command Line

```bash
# Login to MySQL
mysql -u root -p

# Run the setup script
source /path/to/03_DATABASE_SETUP.sql;

# Verify
USE barber_management_db;
SHOW TABLES;
SELECT * FROM v_appointments_full LIMIT 5;
```

### Option 2: Using MySQL GUI Tools

1. **MySQL Workbench:**
   - Open MySQL Workbench
   - Create new connection to localhost
   - Execute SQL script file (03_DATABASE_SETUP.sql)

2. **DBeaver:**
   - Create new MySQL connection
   - Right-click database → SQL Script → Execute file
   - Select 03_DATABASE_SETUP.sql

### Option 3: Docker

```bash
# Create docker-compose.yml
cat > docker-compose.yml << 'EOF'
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: root_password
      MYSQL_DATABASE: barber_management_db
      MYSQL_USER: barber_app
      MYSQL_PASSWORD: app_password
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./03_DATABASE_SETUP.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - barber_network

  phpmyadmin:
    image: phpmyadmin:latest
    environment:
      PMA_HOST: mysql
      PMA_USER: root
      PMA_PASSWORD: root_password
    ports:
      - "8080:80"
    depends_on:
      - mysql
    networks:
      - barber_network

volumes:
  mysql_data:

networks:
  barber_network:
EOF

# Start services
docker-compose up -d

# Access phpMyAdmin at http://localhost:8080
```

### Verify Database

```bash
# Check tables
SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'barber_management_db';

# Check sample data
SELECT * FROM users LIMIT 5;
SELECT * FROM barbers;

# Check views
SELECT * FROM v_barber_stats;
```

---

## DEVELOPMENT

### Backend Development Workflow

```bash
# 1. Start dev server
npm run dev

# 2. Create new feature in controllers
cat > src/controllers/AppointmentController.js << 'EOF'
const { Appointment, Barber, Service } = require('../models');

class AppointmentController {
    async getAll(req, res, next) {
        try {
            const appointments = await Appointment.findAll({
                include: ['Barber', 'Customer']
            });
            res.json({
                success: true,
                data: appointments
            });
        } catch (error) {
            next(error);
        }
    }
    
    // ... other methods
}

module.exports = new AppointmentController();
EOF

# 3. Create routes
cat > src/routes/appointments.routes.js << 'EOF'
const express = require('express');
const router = express.Router();
const AppointmentController = require('../controllers/AppointmentController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

router.get('/', authenticate, AppointmentController.getAll);
router.post('/', authenticate, AppointmentController.create);

module.exports = router;
EOF

# 4. Test with curl or Postman
curl -X GET http://localhost:5000/api/v1/appointments \
  -H "Authorization: Bearer your_jwt_token"
```

### Frontend Development Workflow

```bash
# 1. Create component
mkdir -p src/components/Appointment
cat > src/components/Appointment/AppointmentList.jsx << 'EOF'
import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function AppointmentList() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const response = await api.get('/appointments');
            setAppointments(response.data.data);
        } catch (error) {
            console.error('Failed to fetch:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="appointment-list">
            {appointments.map(apt => (
                <div key={apt.appointment_id} className="card">
                    <h3>{apt.barber_name}</h3>
                    <p>{apt.appointment_date} - {apt.appointment_time}</p>
                </div>
            ))}
        </div>
    );
}
EOF

# 2. Import and use in page
# 3. Test in browser
```

---

## TESTING

### Backend Testing

```bash
# Create test file
mkdir tests && cat > tests/appointment.test.js << 'EOF'
const request = require('supertest');
const app = require('../src/app');

describe('Appointment API', () => {
    let token;
    
    beforeAll(async () => {
        // Login and get token
        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({
                email: 'customer1@example.com',
                password: 'password123'
            });
        token = res.body.data.accessToken;
    });

    test('GET /api/v1/appointments should return list', async () => {
        const res = await request(app)
            .get('/api/v1/appointments')
            .set('Authorization', `Bearer ${token}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
    });

    test('POST /api/v1/appointments should create', async () => {
        const res = await request(app)
            .post('/api/v1/appointments')
            .set('Authorization', `Bearer ${token}`)
            .send({
                barber_id: 1,
                service_id: 1,
                appointment_date: '2024-02-15',
                appointment_time: '10:00:00'
            });
        
        expect(res.statusCode).toBe(201);
        expect(res.body.success).toBe(true);
    });
});
EOF

# Run tests
npm test

# With coverage
npm run test:coverage
```

### Frontend Testing

```bash
# Install testing libraries
npm install --save-dev @testing-library/react @testing-library/jest-dom vitest

# Create test file
cat > src/components/Appointment/__tests__/AppointmentList.test.jsx << 'EOF'
import { render, screen, waitFor } from '@testing-library/react';
import AppointmentList from '../AppointmentList';
import * as api from '../../../services/api';

jest.mock('../../../services/api');

describe('AppointmentList', () => {
    test('renders appointment list', async () => {
        api.get.mockResolvedValue({
            data: {
                data: [
                    {
                        appointment_id: 1,
                        barber_name: 'John',
                        appointment_date: '2024-02-15',
                        appointment_time: '10:00:00'
                    }
                ]
            }
        });

        render(<AppointmentList />);
        
        await waitFor(() => {
            expect(screen.getByText('John')).toBeInTheDocument();
        });
    });
});
EOF

# Run tests
npm run test
```

---

## DEPLOYMENT

### Backend Deployment (AWS EC2)

```bash
# 1. Launch EC2 instance
# Ubuntu 20.04 LTS, t3.micro

# 2. SSH into instance
ssh -i key.pem ubuntu@your-instance-ip

# 3. Install dependencies
sudo apt update
sudo apt install -y curl git
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt install -y nodejs

# 4. Install MySQL client
sudo apt install -y mysql-client

# 5. Clone backend
git clone https://github.com/your-org/barber-backend.git
cd barber-backend
npm install --production

# 6. Create .env for production
cat > .env << 'EOF'
NODE_ENV=production
PORT=5000
DB_HOST=your-rds-endpoint.amazonaws.com
DB_NAME=barber_management_db
DB_USER=db_user
DB_PASSWORD=secure_password
JWT_SECRET=very_long_secure_random_string
...
EOF

# 7. Setup PM2 for process management
sudo npm install -g pm2
pm2 start server.js --name "barber-api"
pm2 startup
pm2 save

# 8. Setup Nginx reverse proxy
sudo apt install -y nginx

sudo tee /etc/nginx/sites-available/barber-api > /dev/null <<EOF
server {
    listen 80;
    server_name api.barber-appointment.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/barber-api /etc/nginx/sites-enabled/
sudo systemctl restart nginx

# 9. Setup SSL with Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.barber-appointment.com
```

### Frontend Deployment (Vercel)

```bash
# 1. Push to GitHub
git add .
git commit -m "Deploy frontend"
git push origin main

# 2. Connect to Vercel
# Visit https://vercel.com
# Click "New Project"
# Select your GitHub repo
# Set environment variables:
VITE_API_URL=https://api.barber-appointment.com/api/v1

# 3. Deploy
# Vercel automatically deploys on push to main

# 4. Configure custom domain
# Domain settings → Add domain
```

### Database Deployment (AWS RDS)

```bash
# 1. Create RDS MySQL instance
# - Engine: MySQL 8.0
# - Instance class: db.t3.micro (free tier)
# - Storage: 20 GB
# - Multi-AZ: No (for dev)

# 2. Configure security group
# Allow inbound traffic on port 3306 from EC2 security group

# 3. Connect from EC2
mysql -h your-rds-endpoint.amazonaws.com -u admin -p barber_management_db < 03_DATABASE_SETUP.sql

# 4. Backup strategy
# - Enable automated backups (7 days retention)
# - Enable Multi-AZ for production
```

### CI/CD Pipeline (GitHub Actions)

```bash
# Create workflow file
mkdir -p .github/workflows

cat > .github/workflows/deploy.yml << 'EOF'
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Use Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '16'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Run linter
      run: npm run lint
    
    - name: Deploy to EC2
      env:
        DEPLOY_KEY: ${{ secrets.DEPLOY_KEY }}
      run: |
        echo "$DEPLOY_KEY" > deploy_key
        chmod 600 deploy_key
        ssh -i deploy_key ubuntu@your-instance-ip 'cd barber-backend && git pull && npm install && pm2 restart all'
EOF
```

---

## MONITORING & MAINTENANCE

### Application Monitoring

```bash
# Monitor logs
pm2 logs barber-api

# Monitor performance
pm2 monit

# Check status
pm2 status
```

### Database Backups

```bash
# Manual backup
mysqldump -u admin -p barber_management_db > backup_$(date +%Y%m%d).sql

# Upload to S3
aws s3 cp backup_20240115.sql s3://barber-backups/

# Automated backup (cron)
# 0 2 * * * mysqldump -u admin -p barber_management_db | gzip > /backups/$(date +\%Y\%m\%d).sql.gz
```

### Monitoring Tools

```bash
# Install monitoring
npm install --save newrelic
# or
npm install --save datadog-agent

# Setup in server.js
require('newrelic');
// or
require('dd-trace').init();
```

---

## TROUBLESHOOTING

### Common Issues & Solutions

**Issue 1: Database Connection Error**
```bash
# Check MySQL is running
sudo systemctl status mysql

# Check credentials in .env
# Test connection
mysql -u root -p -h localhost -D barber_management_db

# Check firewall rules (AWS)
# Security Group → Inbound Rules → 3306
```

**Issue 2: JWT Token Expired**
```bash
# Implement refresh token logic in backend
// Check token expiry
// Use refresh token to get new access token
// Frontend stores token in localStorage with refresh logic
```

**Issue 3: CORS Errors**
```bash
# Check CORS configuration in backend
// .env: CORS_ORIGIN=http://localhost:3000

// In app.js
app.use(cors({ 
    origin: process.env.CORS_ORIGIN?.split(','),
    credentials: true 
}));
```

**Issue 4: Slots Booking Conflict**
```bash
# Use database transaction
BEGIN TRANSACTION
  SELECT * FROM barber_slots WHERE ... FOR UPDATE;
  INSERT INTO appointments ...;
  UPDATE barber_slots SET is_available = FALSE ...;
COMMIT;
```

**Issue 5: Performance Issues**
```bash
# Add indexes
ALTER TABLE appointments ADD INDEX idx_barber_date (barber_id, appointment_date);

# Use Redis caching
npm install redis

# Cache barber list, services
const redis = new Redis();
const barbers = await redis.get('barbers');
```

---

## PRODUCTION CHECKLIST

- [ ] Environment variables configured
- [ ] Database backups enabled
- [ ] SSL certificate installed
- [ ] Error monitoring (Sentry/Datadog)
- [ ] Log aggregation (CloudWatch/ELK)
- [ ] Database indexes optimized
- [ ] API rate limiting enabled
- [ ] CORS properly configured
- [ ] Sensitive data encrypted
- [ ] Tests passing (80%+ coverage)
- [ ] Load testing performed
- [ ] Security audit completed
- [ ] Documentation up to date
- [ ] Team trained on deployment

---

**Last Updated:** 2024-01-15
**Version:** 1.0
