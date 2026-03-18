# PROMPT CHI TIẾT CHO AI AGENT - BARBER APPOINTMENT MANAGEMENT SYSTEM

## **PHẦN I: THÔNG TIN DỰ ÁN**

### 1. Tên Dự Án
**Barber Appointment Management System** (Hệ thống Quản lý Lịch Hẹn Cắt Tóc)

### 2. Mô Tả Dự Án
Một nền tảng web quản lý lịch hẹn cho các tiệm cắt tóc, cho phép khách hàng đặt lịch hẹn với các thợ cắt tóc, thanh toán trực tuyến, đánh giá dịch vụ, và quản lý lịch tập trung cho quản trị viên.

### 3. Công Nghệ Stack

**Backend (BE):**
- **Framework**: Node.js + Express.js
- **Kiến trúc**: MVC (Model-View-Controller)
- **Database**: MySQL 8.0+
- **ORM**: Sequelize hoặc TypeORM
- **Authentication**: JWT (JSON Web Token)
- **Validation**: Joi hoặc Express-validator
- **Logging**: Winston
- **Environment**: Dotenv

**Frontend (FE):**
- **Frameworks**: React + Vue.js (hoặc lựa chọn một trong hai)
- **State Management**: Redux (React) hoặc Vuex (Vue)
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS / Bootstrap 5
- **Responsive Design**: Mobile-first

---

## **PHẦN II: BACKEND REQUIREMENTS**

### A. CẤU TRÚC THƯFILEUCƯ

```
barber-appointment-backend/
│
├── src/
│   ├── models/                    # Database models (Sequelize)
│   │   ├── User.js
│   │   ├── Barber.js
│   │   ├── Service.js
│   │   ├── Appointment.js
│   │   ├── AppointmentService.js
│   │   ├── BarberSlot.js
│   │   ├── Payment.js
│   │   ├── Review.js
│   │   ├── Promotion.js
│   │   └── Log.js
│   │
│   ├── controllers/               # Business logic layer
│   │   ├── AuthController.js      # Login, register, JWT
│   │   ├── UserController.js      # CRUD users
│   │   ├── BarberController.js    # CRUD barbers, ratings
│   │   ├── ServiceController.js   # CRUD services
│   │   ├── AppointmentController.js # Booking, update status
│   │   ├── PaymentController.js   # Process payments
│   │   ├── ReviewController.js    # Create, get reviews
│   │   ├── PromotionController.js # Apply promo codes
│   │   ├── DashboardController.js # Analytics & reports
│   │   └── BarberSlotController.js # Manage slots
│   │
│   ├── routes/                    # API endpoints
│   │   ├── index.js               # Route aggregator
│   │   ├── auth.routes.js         # Auth endpoints
│   │   ├── users.routes.js
│   │   ├── barbers.routes.js
│   │   ├── services.routes.js
│   │   ├── appointments.routes.js
│   │   ├── payments.routes.js
│   │   ├── reviews.routes.js
│   │   ├── promotions.routes.js
│   │   ├── dashboard.routes.js
│   │   └── slots.routes.js
│   │
│   ├── middlewares/               # Custom middlewares
│   │   ├── authMiddleware.js      # JWT verification
│   │   ├── roleMiddleware.js      # Role-based access control
│   │   ├── errorHandler.js        # Global error handling
│   │   ├── validationMiddleware.js # Input validation
│   │   └── loggingMiddleware.js   # Request/response logging
│   │
│   ├── services/                  # Business logic (reusable)
│   │   ├── AuthService.js         # Auth logic
│   │   ├── EmailService.js        # Email notifications
│   │   ├── SMSService.js          # SMS notifications
│   │   ├── AppointmentService.js  # Booking logic
│   │   ├── PaymentService.js      # Payment processing
│   │   ├── PromotionService.js    # Discount calculations
│   │   └── ReportService.js       # Generate reports
│   │
│   ├── validators/                # Input validation schemas
│   │   ├── authValidator.js
│   │   ├── appointmentValidator.js
│   │   ├── paymentValidator.js
│   │   └── userValidator.js
│   │
│   ├── utils/                     # Helper functions
│   │   ├── logger.js              # Logging setup
│   │   ├── responseHandler.js     # Standardized responses
│   │   ├── errorHandler.js        # Custom error classes
│   │   ├── dateHelper.js          # Date utilities
│   │   ├── cryptoHelper.js        # Encryption
│   │   └── constants.js           # App constants
│   │
│   ├── config/                    # Configuration files
│   │   ├── database.js            # Database connection
│   │   ├── environment.js         # Environment variables
│   │   ├── jwt.js                 # JWT configuration
│   │   └── email.js               # Email configuration
│   │
│   ├── seeders/                   # Database seeds
│   │   ├── 001-users.js
│   │   ├── 002-services.js
│   │   ├── 003-barbers.js
│   │   └── 004-promotions.js
│   │
│   ├── migrations/                # Database migrations
│   │   └── .gitkeep
│   │
│   └── app.js                     # Express app setup
│
├── .env                           # Environment variables (gitignored)
├── .env.example                   # Example environment file
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js                      # Entry point
```

---

### B. API ENDPOINTS SPECIFICATION

#### **1. Authentication APIs**
```
POST   /api/v1/auth/register        - Register new user
POST   /api/v1/auth/login           - Login user
POST   /api/v1/auth/refresh-token   - Refresh JWT token
POST   /api/v1/auth/logout          - Logout user
POST   /api/v1/auth/forgot-password - Request password reset
POST   /api/v1/auth/reset-password  - Reset password
GET    /api/v1/auth/verify-email    - Verify email token
```

#### **2. User Management APIs**
```
GET    /api/v1/users                - Get all users (admin only)
GET    /api/v1/users/:id            - Get user profile
PUT    /api/v1/users/:id            - Update user profile
DELETE /api/v1/users/:id            - Delete user account
GET    /api/v1/users/:id/appointments - Get user's appointments
```

#### **3. Barber Management APIs**
```
GET    /api/v1/barbers              - Get all barbers
GET    /api/v1/barbers/:id          - Get barber details
POST   /api/v1/barbers              - Create barber (admin)
PUT    /api/v1/barbers/:id          - Update barber info
DELETE /api/v1/barbers/:id          - Delete barber (admin)
GET    /api/v1/barbers/:id/reviews  - Get barber reviews
GET    /api/v1/barbers/:id/stats    - Get barber statistics
PUT    /api/v1/barbers/:id/availability - Update availability
```

#### **4. Service Management APIs**
```
GET    /api/v1/services             - Get all services
GET    /api/v1/services/:id         - Get service details
POST   /api/v1/services             - Create service (admin)
PUT    /api/v1/services/:id         - Update service
DELETE /api/v1/services/:id         - Delete service (admin)
```

#### **5. Appointment APIs**
```
GET    /api/v1/appointments         - Get all appointments (filtered)
GET    /api/v1/appointments/:id     - Get appointment details
POST   /api/v1/appointments         - Create appointment (booking)
PUT    /api/v1/appointments/:id     - Update appointment
DELETE /api/v1/appointments/:id     - Cancel appointment
GET    /api/v1/appointments/barber/:id/slots - Get available slots
PATCH  /api/v1/appointments/:id/status - Change appointment status
```

#### **6. Payment APIs**
```
GET    /api/v1/payments             - Get all payments (admin)
POST   /api/v1/payments             - Process payment
GET    /api/v1/payments/:id         - Get payment details
PUT    /api/v1/payments/:id/status  - Update payment status
POST   /api/v1/payments/:id/refund  - Refund payment
```

#### **7. Review APIs**
```
GET    /api/v1/reviews              - Get all reviews
POST   /api/v1/reviews              - Create review
GET    /api/v1/reviews/barber/:id   - Get barber reviews
PUT    /api/v1/reviews/:id          - Update review
DELETE /api/v1/reviews/:id          - Delete review (owner/admin)
```

#### **8. Promotion APIs**
```
GET    /api/v1/promotions           - Get active promotions
POST   /api/v1/promotions           - Create promo (admin)
PUT    /api/v1/promotions/:id       - Update promo
DELETE /api/v1/promotions/:id       - Delete promo
POST   /api/v1/promotions/validate  - Validate promo code
GET    /api/v1/promotions/:code/info - Get promo info by code
```

#### **9. Barber Slots APIs**
```
GET    /api/v1/slots/barber/:id/:date - Get slots for specific date
POST   /api/v1/slots/generate       - Generate slots (admin)
PUT    /api/v1/slots/:id            - Update slot
DELETE /api/v1/slots/:id            - Delete slot
```

#### **10. Dashboard/Analytics APIs**
```
GET    /api/v1/dashboard/summary    - Dashboard metrics
GET    /api/v1/dashboard/revenue    - Revenue statistics
GET    /api/v1/dashboard/appointments - Appointment stats
GET    /api/v1/dashboard/barber-stats - Barber performance
GET    /api/v1/dashboard/reports/daily - Daily reports
```

---

### C. RESPONSE FORMAT STANDARD

```javascript
// Success Response
{
    "success": true,
    "status": 200,
    "message": "Operation successful",
    "data": {
        // Returned data
    },
    "timestamp": "2024-01-15T10:30:00Z"
}

// Error Response
{
    "success": false,
    "status": 400,
    "message": "Validation error",
    "errors": [
        {
            "field": "email",
            "message": "Invalid email format"
        }
    ],
    "timestamp": "2024-01-15T10:30:00Z"
}

// Paginated Response
{
    "success": true,
    "status": 200,
    "data": {
        "items": [...],
        "pagination": {
            "page": 1,
            "limit": 20,
            "total": 100,
            "pages": 5
        }
    }
}
```

---

### D. AUTHENTICATION & AUTHORIZATION

**JWT Token Structure:**
```
Header: { "alg": "HS256", "typ": "JWT" }
Payload: {
    "id": "user_id",
    "email": "user@example.com",
    "role": "customer|barber|admin",
    "iat": timestamp,
    "exp": timestamp
}
```

**Role-Based Access Control (RBAC):**
```javascript
// Customer permissions
- View own profile & appointments
- Book appointments
- Cancel appointments
- Leave reviews
- Apply promotions

// Barber permissions
- View own profile & appointments
- Manage own availability/slots
- View earnings
- Access own reviews

// Admin permissions
- Full CRUD on all entities
- View analytics & reports
- Manage all users
- System configuration
```

---

### E. VALIDATION RULES

```javascript
// User Registration
{
    email: "required|email|unique:users",
    phone: "required|phone|unique:users",
    full_name: "required|string|max:100",
    password: "required|min:8|strong",
    role: "in:customer,barber"
}

// Appointment Booking
{
    barber_id: "required|exists:barbers",
    service_id: "required|exists:services",
    appointment_date: "required|date|after:today",
    appointment_time: "required|time",
    notes: "string|max:500"
}

// Payment
{
    appointment_id: "required|exists:appointments",
    amount: "required|numeric|min:0",
    payment_method: "in:cash,card,e_wallet,bank_transfer"
}
```

---

### F. ERROR HANDLING

**HTTP Status Codes:**
- 200: OK
- 201: Created
- 400: Bad Request (validation errors)
- 401: Unauthorized (not logged in)
- 403: Forbidden (no permission)
- 404: Not Found
- 409: Conflict (duplicate, slot taken)
- 422: Unprocessable Entity
- 500: Internal Server Error

**Custom Error Classes:**
```javascript
- ValidationError (400)
- AuthenticationError (401)
- AuthorizationError (403)
- NotFoundError (404)
- ConflictError (409)
- ServerError (500)
```

---

### G. BUSINESS LOGIC RULES

1. **Appointment Booking:**
   - Slot phải là available
   - Appointment date phải > hôm nay
   - Kiểm tra barber's working hours
   - Không thể book trùng thời gian

2. **Payment Processing:**
   - Payment phải có appointment hợp lệ
   - Không được thanh toán hai lần
   - Hỗ trợ multiple payment methods

3. **Promotions:**
   - Chỉ áp dụng khi còn usage limit
   - Kiểm tra valid date range
   - Cộng dồn discount nếu có multiple services

4. **Review System:**
   - Chỉ review sau khi appointment completed
   - Một appointment chỉ review một lần
   - Rating 1-5 stars

5. **Barber Ratings:**
   - Auto-update khi có review mới
   - Tính trung bình của tất cả reviews
   - Hiển thị trên profile

---

### H. SECURITY REQUIREMENTS

1. **Password Security:**
   - Hash với bcrypt (min 10 rounds)
   - Min 8 characters, mix uppercase/lowercase/numbers

2. **JWT Security:**
   - Access token: 1 hour expiry
   - Refresh token: 7 days expiry
   - Store refresh token securely

3. **API Security:**
   - Rate limiting: 100 requests per 15 minutes
   - CORS configuration
   - Input sanitization
   - SQL injection prevention (ORM)

4. **Data Privacy:**
   - Sensitive data encryption
   - GDPR compliance logging
   - Audit trail for all operations

---

### I. LOGGING & MONITORING

```javascript
// Log levels: error, warn, info, debug
// Log format: timestamp | level | message | metadata

// Key events to log:
- User login/logout
- CRUD operations
- Payment transactions
- Error exceptions
- API access
```

---

## **PHẦN III: FRONTEND REQUIREMENTS**

### A. CẤU TRÚC THƯƠNG FOLDER

```
barber-appointment-frontend/
│
├── public/
│   ├── favicon.ico
│   ├── manifest.json
│   └── index.html
│
├── src/
│   ├── components/                # Reusable UI components
│   │   ├── Navigation/
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── Footer.jsx
│   │   ├── Common/
│   │   │   ├── Button.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── Card.jsx
│   │   │   └── Alert.jsx
│   │   ├── Forms/
│   │   │   ├── LoginForm.jsx
│   │   │   ├── RegisterForm.jsx
│   │   │   ├── AppointmentForm.jsx
│   │   │   ├── ReviewForm.jsx
│   │   │   └── ProfileForm.jsx
│   │   ├── Appointment/
│   │   │   ├── AppointmentList.jsx
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── AppointmentDetails.jsx
│   │   │   └── BookingStep.jsx
│   │   ├── Barber/
│   │   │   ├── BarberCard.jsx
│   │   │   ├── BarberList.jsx
│   │   │   ├── BarberProfile.jsx
│   │   │   └── BarberReviews.jsx
│   │   ├── Service/
│   │   │   ├── ServiceCard.jsx
│   │   │   ├── ServiceList.jsx
│   │   │   └── ServiceSelector.jsx
│   │   ├── Payment/
│   │   │   ├── PaymentForm.jsx
│   │   │   ├── PaymentMethodSelector.jsx
│   │   │   └── PaymentSuccess.jsx
│   │   └── Dashboard/
│   │       ├── DashboardCard.jsx
│   │       ├── Chart.jsx
│   │       └── StatsSummary.jsx
│   │
│   ├── pages/                     # Page components
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Barbers.jsx
│   │   ├── BarberDetail.jsx
│   │   ├── Services.jsx
│   │   ├── Booking.jsx
│   │   ├── Appointments.jsx
│   │   ├── AppointmentDetail.jsx
│   │   ├── Payment.jsx
│   │   ├── PaymentSuccess.jsx
│   │   ├── Reviews.jsx
│   │   ├── Profile.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Admin/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── UserManagement.jsx
│   │   │   ├── BarberManagement.jsx
│   │   │   ├── ServiceManagement.jsx
│   │   │   ├── ReportPage.jsx
│   │   │   └── SettingsPage.jsx
│   │   └── NotFound.jsx
│   │
│   ├── services/                  # API call services
│   │   ├── api.js                 # Axios instance
│   │   ├── authService.js         # Auth API calls
│   │   ├── userService.js
│   │   ├── barberService.js
│   │   ├── serviceService.js
│   │   ├── appointmentService.js
│   │   ├── paymentService.js
│   │   ├── reviewService.js
│   │   └── promotionService.js
│   │
│   ├── redux/ (or vuex/)          # State management
│   │   ├── store.js
│   │   ├── slices/
│   │   │   ├── authSlice.js
│   │   │   ├── userSlice.js
│   │   │   ├── appointmentSlice.js
│   │   │   ├── barberSlice.js
│   │   │   ├── serviceSlice.js
│   │   │   └── uiSlice.js
│   │   └── actions/
│   │
│   ├── utils/                     # Utility functions
│   │   ├── formatters.js          # Date, money formatting
│   │   ├── validators.js          # Form validation
│   │   ├── constants.js           # App constants
│   │   └── helpers.js
│   │
│   ├── hooks/                     # Custom React hooks
│   │   ├── useAuth.js
│   │   ├── useAppointments.js
│   │   ├── useFetch.js
│   │   └── useForm.js
│   │
│   ├── styles/                    # Global styles
│   │   ├── index.css
│   │   ├── variables.css
│   │   └── tailwind.css
│   │
│   ├── assets/                    # Images, icons
│   │   ├── images/
│   │   ├── icons/
│   │   └── svg/
│   │
│   ├── contexts/                  # React Context (if needed)
│   │   └── AppContext.js
│   │
│   ├── App.jsx                    # Main app component
│   ├── index.jsx                  # Entry point
│   └── routing.jsx                # Route configuration
│
├── .env                           # Environment variables
├── .env.example
├── .gitignore
├── package.json
├── vite.config.js (hoặc webpack.config.js)
└── README.md
```

---

### B. PAGE FLOWS & USER STORIES

**1. Customer User Flow:**
```
Home
  ↓
Browse Barbers → View Barber Details → See Reviews & Rating
  ↓
Select Services → Choose Date & Time → Checkout
  ↓
Payment (Multiple methods)
  ↓
Appointment Confirmed → Track Status
  ↓
Leave Review & Rating
```

**2. Barber User Flow:**
```
Login → Dashboard
  ↓
Manage Schedule (Availability/Slots)
  ↓
View Appointments
  ↓
Complete Appointment → Update Status
  ↓
View Earnings & Reviews
```

**3. Admin User Flow:**
```
Login → Admin Dashboard
  ↓
User Management → Barber Management → Service Management
  ↓
View Reports & Analytics → Generate Revenue Reports
  ↓
System Settings → Promotions Management
```

---

### C. KEY FEATURES TO IMPLEMENT

**For Customers:**
- [ ] User registration & login
- [ ] Browse available barbers & services
- [ ] View barber profiles & reviews
- [ ] Real-time slot availability
- [ ] Appointment booking with multiple services
- [ ] Multiple payment methods
- [ ] Appointment history
- [ ] Leave reviews & ratings
- [ ] Apply promotional codes
- [ ] Cancel/reschedule appointments
- [ ] Push notifications

**For Barbers:**
- [ ] Dashboard with upcoming appointments
- [ ] Manage working hours & days off
- [ ] View customer details
- [ ] Update appointment status
- [ ] Track earnings
- [ ] View customer reviews
- [ ] Manage personal profile

**For Admin:**
- [ ] User management (create/edit/delete)
- [ ] Service management
- [ ] Revenue analytics
- [ ] Appointment statistics
- [ ] Promotion management
- [ ] System reports
- [ ] Audit logs

---

### D. RESPONSIVE DESIGN BREAKPOINTS

```css
Mobile: 320px - 640px
Tablet: 641px - 1024px
Desktop: 1025px - 1920px
```

---

### E. DESIGN PATTERNS & BEST PRACTICES

1. **Component Reusability:**
   - Create atomic components (Button, Input, etc.)
   - Use composition over inheritance
   - Props validation with PropTypes/TypeScript

2. **State Management:**
   - Redux: Use for global state (auth, user data)
   - Local State: Use for component-level state (form data)
   - Context API: For theme, language settings

3. **Performance:**
   - Lazy loading for routes
   - Image optimization
   - Memoization for expensive components
   - Virtual scrolling for long lists

4. **Code Quality:**
   - ESLint configuration
   - Code formatting with Prettier
   - Pre-commit hooks with Husky

---

## **PHẦN IV: GENERAL REQUIREMENTS**

### A. ENVIRONMENT VARIABLES (.env)

**Backend:**
```
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=barber_management_db
DB_USER=root
DB_PASSWORD=password
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=1h
REFRESH_TOKEN_SECRET=refresh_secret
REFRESH_TOKEN_EXPIRE=7d
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=app_password
SMS_API_KEY=twilio_key
PAYMENT_GATEWAY=stripe
STRIPE_SECRET_KEY=sk_test_xxx
LOG_LEVEL=info
API_URL=http://localhost:5000
FRONTEND_URL=http://localhost:3000
```

**Frontend:**
```
VITE_API_URL=http://localhost:5000/api/v1
VITE_ENV=development
VITE_APP_NAME=Barber Appointment System
```

---

### B. DEPLOYMENT STRATEGY

**Backend:**
- Deploy to: AWS EC2 / Heroku / DigitalOcean
- Database: AWS RDS / MySQL Managed Services
- Environment: Production, Staging, Development

**Frontend:**
- Deploy to: Vercel / Netlify / AWS S3 + CloudFront
- CDN: CloudFlare

---

### C. TESTING REQUIREMENTS

**Backend:**
- Unit tests: Jest (80% coverage)
- Integration tests: Supertest
- API testing: Postman collection

**Frontend:**
- Component tests: React Testing Library
- Integration tests: Cypress/Playwright
- Visual tests: Percy

---

### D. DOCUMENTATION

1. API Documentation: Swagger/OpenAPI
2. Database Documentation: ERD diagram
3. Deployment Guide
4. Development Setup Guide
5. Code Style Guide

---

## **PHẦN V: GỢI Ý PROMPT CHO AI AGENT**

### **Khi muốn AI tạo Backend Controllers:**
```
"Tạo AppointmentController cho hệ thống đặt lịch hẹn barber.
Yêu cầu:
1. Implement tất cả CRUD operations (create, read, update, delete)
2. Endpoint POST /api/v1/appointments phải validate:
   - barber_id, service_id, appointment_date, appointment_time
   - Check xem slot đó available không (query từ barber_slots table)
   - Kiểm tra appointment không trùng thời gian
3. Endpoint GET /api/v1/appointments phải:
   - Hỗ trợ filter theo status, barber_id, customer_id
   - Hỗ trợ pagination (page, limit)
   - Sort theo appointment_date
4. Endpoint PUT /api/v1/appointments/:id phải:
   - Chỉ cho phép owner hoặc barber hoặc admin update
   - Không được update appointment_date/time nếu đã confirm
5. Sử dụng Sequelize ORM, async/await
6. Return format theo chuẩn success/error response
7. Log tất cả operations vào audit trail"
```

### **Khi muốn AI tạo Frontend Components:**
```
"Tạo React component BookingWizard cho hệ thống đặt lịch hẹn.
Yêu cầu:
1. Multi-step form:
   - Step 1: Select barber (list với rating, photo)
   - Step 2: Select services (checkbox multiple, hiển thị price)
   - Step 3: Select date & time (calendar + time picker)
   - Step 4: Review & Checkout
2. Real-time price calculation khi select services
3. Disable past dates, barber's days off, booked slots
4. Responsive design (mobile-first)
5. Form validation
6. API integration với appointmentService
7. Loading states, error handling
8. Sử dụng Tailwind CSS cho styling"
```

---

## **PHẦN VI: PRIORITY DEVELOPMENT ORDER**

**Phase 1 (MVP - Week 1-2):**
- Database setup & models
- Authentication (login/register)
- User profiles
- Basic barber listing
- Service listing

**Phase 2 (Week 3-4):**
- Appointment booking
- Slot management
- Payment processing
- Review system

**Phase 3 (Week 5-6):**
- Dashboard & analytics
- Admin panel
- Promotions
- Notifications

**Phase 4 (Week 7+):**
- Mobile app (React Native)
- Advanced features
- Performance optimization
- Testing & bug fixes

---

## **PHẦN VII: TESTING CHECKLIST**

- [ ] All API endpoints return correct status codes
- [ ] Authentication token works properly
- [ ] Slot booking prevents double-booking
- [ ] Payment processing flow works end-to-end
- [ ] Review creation updates barber rating
- [ ] Pagination works correctly
- [ ] Error messages are clear
- [ ] Frontend forms validate input correctly
- [ ] Responsive design on mobile/tablet/desktop
- [ ] Database indexes improve query performance

---

**Ngày tạo:** 2024-01-15
**Phiên bản:** 1.0
**Last Updated:** 2024-01-15
```
