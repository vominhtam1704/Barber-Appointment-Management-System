# Barber Appointment Management System - Database Design

## 1. KIẾN TRÚC DATABASE

### Database Name: `barber_management_db`
### Database Type: MySQL 8.0+
### Charset: utf8mb4

---

## 2. ENTITY RELATIONSHIP DIAGRAM (ERD)

```
┌─────────────────────────────────────────────────────────────────┐
│                         BARBER SYSTEM                            │
├─────────────────────────────────────────────────────────────────┤
│
│  ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│  │    Users     │      │   Barbers    │      │  Services    │
│  ├──────────────┤      ├──────────────┤      ├──────────────┤
│  │ user_id (PK)│◄─────►│barber_id (PK)│      │service_id(PK)│
│  │ email       │      │ user_id (FK) │      │service_name  │
│  │ phone       │      │ specialist   │      │price         │
│  │ full_name   │      │ rating       │      │duration_min  │
│  │ role        │      │ is_available │      │description   │
│  │ password    │      │ bio          │      │category      │
│  │ created_at  │      │ created_at   │      │created_at    │
│  │ updated_at  │      │ updated_at   │      │updated_at    │
│  └──────────────┘      └──────────────┘      └──────────────┘
│         ▲
│         │ (1:1)
│         │
│         │
│  ┌──────────────────────────────────────────────────────────┐
│  │          Appointments                                     │
│  ├──────────────────────────────────────────────────────────┤
│  │ appointment_id (PK)                                      │
│  │ customer_id (FK) ──────► Users                           │
│  │ barber_id (FK) ──────► Barbers                          │
│  │ service_id (FK) ──────► Services                        │
│  │ appointment_date                                         │
│  │ appointment_time                                         │
│  │ status (pending/confirmed/completed/cancelled)          │
│  │ notes                                                    │
│  │ total_price                                              │
│  │ created_at                                               │
│  │ updated_at                                               │
│  └──────────────────────────────────────────────────────────┘
│         │ (1:Many)
│         │
│         │
│  ┌──────────────────────────────────────────────────────────┐
│  │      Appointment_Services                                │
│  ├──────────────────────────────────────────────────────────┤
│  │ appt_service_id (PK)                                     │
│  │ appointment_id (FK)                                      │
│  │ service_id (FK)                                          │
│  │ price_at_time                                            │
│  │ quantity                                                 │
│  └──────────────────────────────────────────────────────────┘
│
│  ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│  │   Reviews    │      │   Payment    │      │ BarberSlots  │
│  ├──────────────┤      ├──────────────┤      ├──────────────┤
│  │ review_id(PK)│      │payment_id(PK)│      │ slot_id (PK) │
│  │appt_id (FK)  │      │appt_id (FK)  │      │barber_id(FK) │
│  │customer_id(FK)      │customer_id(FK)      │slot_date     │
│  │rating       │      │amount       │      │slot_time     │
│  │comment      │      │method       │      │is_available  │
│  │created_at  │      │status       │      │created_at    │
│  └──────────────┘      │created_at   │      └──────────────┘
│                        │updated_at   │
│                        └──────────────┘
│
│  ┌──────────────┐      ┌──────────────┐
│  │ Promotions   │      │  Logs        │
│  ├──────────────┤      ├──────────────┤
│  │promo_id (PK) │      │ log_id (PK)  │
│  │code          │      │ user_id (FK) │
│  │discount_type │      │action        │
│  │discount_value│      │entity_type   │
│  │description   │      │entity_id     │
│  │valid_from    │      │old_data      │
│  │valid_to      │      │new_data      │
│  │usage_limit   │      │created_at    │
│  │current_usage │      └──────────────┘
│  │created_at    │
│  └──────────────┘
│
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. BẢNG CHI TIẾT

### 3.1 Users (Người dùng - Khách hàng & Quản lý)
```sql
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('customer', 'barber', 'admin') DEFAULT 'customer',
    profile_picture_url VARCHAR(255),
    address VARCHAR(255),
    city VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_phone (phone),
    INDEX idx_role (role),
    INDEX idx_created_at (created_at)
);
```

### 3.2 Barbers (Thợ cắt tóc)
```sql
CREATE TABLE barbers (
    barber_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE,
    specialization VARCHAR(200),
    bio TEXT,
    years_experience INT,
    rating DECIMAL(3,2) DEFAULT 5.00,
    total_appointments INT DEFAULT 0,
    is_available BOOLEAN DEFAULT TRUE,
    working_hours_start TIME DEFAULT '08:00:00',
    working_hours_end TIME DEFAULT '17:00:00',
    days_off VARCHAR(100),
    profile_image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_is_available (is_available),
    INDEX idx_rating (rating)
);
```

### 3.3 Services (Dịch vụ)
```sql
CREATE TABLE services (
    service_id INT PRIMARY KEY AUTO_INCREMENT,
    service_name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    price DECIMAL(10,2) NOT NULL,
    duration_minutes INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    image_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_category (category),
    INDEX idx_price (price),
    INDEX idx_is_active (is_active)
);
```

### 3.4 Appointments (Lịch hẹn)
```sql
CREATE TABLE appointments (
    appointment_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    barber_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status ENUM('pending', 'confirmed', 'completed', 'cancelled', 'no_show') DEFAULT 'pending',
    total_price DECIMAL(10,2) NOT NULL,
    notes TEXT,
    cancellation_reason VARCHAR(255),
    rating_given BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (customer_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (barber_id) REFERENCES barbers(barber_id) ON DELETE RESTRICT,
    INDEX idx_customer_date (customer_id, appointment_date),
    INDEX idx_barber_date (barber_id, appointment_date),
    INDEX idx_status (status),
    INDEX idx_appointment_date (appointment_date),
    UNIQUE KEY unique_barber_slot (barber_id, appointment_date, appointment_time)
);
```

### 3.5 Appointment_Services (Chi tiết dịch vụ trong lịch hẹn)
```sql
CREATE TABLE appointment_services (
    appt_service_id INT PRIMARY KEY AUTO_INCREMENT,
    appointment_id INT NOT NULL,
    service_id INT NOT NULL,
    price_at_time DECIMAL(10,2) NOT NULL,
    quantity INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE CASCADE,
    FOREIGN KEY (service_id) REFERENCES services(service_id) ON DELETE RESTRICT,
    INDEX idx_appointment (appointment_id),
    INDEX idx_service (service_id)
);
```

### 3.6 BarberSlots (Slot thời gian của thợ)
```sql
CREATE TABLE barber_slots (
    slot_id INT PRIMARY KEY AUTO_INCREMENT,
    barber_id INT NOT NULL,
    slot_date DATE NOT NULL,
    slot_time TIME NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (barber_id) REFERENCES barbers(barber_id) ON DELETE CASCADE,
    INDEX idx_barber_date (barber_id, slot_date),
    INDEX idx_available (is_available),
    UNIQUE KEY unique_barber_slot (barber_id, slot_date, slot_time)
);
```

### 3.7 Payments (Thanh toán)
```sql
CREATE TABLE payments (
    payment_id INT PRIMARY KEY AUTO_INCREMENT,
    appointment_id INT NOT NULL,
    customer_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'card', 'e_wallet', 'bank_transfer') DEFAULT 'cash',
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    transaction_id VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_status (status),
    INDEX idx_appointment (appointment_id),
    INDEX idx_customer (customer_id),
    INDEX idx_created_at (created_at)
);
```

### 3.8 Reviews (Đánh giá)
```sql
CREATE TABLE reviews (
    review_id INT PRIMARY KEY AUTO_INCREMENT,
    appointment_id INT NOT NULL,
    customer_id INT NOT NULL,
    barber_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (barber_id) REFERENCES barbers(barber_id) ON DELETE CASCADE,
    INDEX idx_barber (barber_id),
    INDEX idx_customer (customer_id),
    UNIQUE KEY unique_review (appointment_id)
);
```

### 3.9 Promotions (Khuyến mãi)
```sql
CREATE TABLE promotions (
    promo_id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(50) UNIQUE NOT NULL,
    discount_type ENUM('percentage', 'fixed_amount') DEFAULT 'percentage',
    discount_value DECIMAL(10,2) NOT NULL,
    description TEXT,
    valid_from DATE NOT NULL,
    valid_to DATE NOT NULL,
    usage_limit INT,
    current_usage INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_code (code),
    INDEX idx_valid_dates (valid_from, valid_to),
    INDEX idx_is_active (is_active)
);
```

### 3.10 Logs (Hoạt động & Audit Trail)
```sql
CREATE TABLE logs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50),
    entity_id INT,
    old_data JSON,
    new_data JSON,
    description TEXT,
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_user_date (user_id, created_at),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_action (action)
);
```

---

## 4. VIEWS HỮU ÍCH

### View 4.1: Danh sách lịch hẹn với thông tin đầy đủ
```sql
CREATE VIEW v_appointments_full AS
SELECT 
    a.appointment_id,
    a.customer_id,
    u_customer.full_name AS customer_name,
    u_customer.phone AS customer_phone,
    a.barber_id,
    b.user_id AS barber_user_id,
    u_barber.full_name AS barber_name,
    s.service_name,
    s.price,
    a.appointment_date,
    a.appointment_time,
    CONCAT(a.appointment_date, ' ', a.appointment_time) AS datetime_appointment,
    a.status,
    a.total_price,
    a.notes,
    a.created_at
FROM appointments a
JOIN users u_customer ON a.customer_id = u_customer.user_id
JOIN barbers b ON a.barber_id = b.barber_id
JOIN users u_barber ON b.user_id = u_barber.user_id
LEFT JOIN appointment_services appt_s ON a.appointment_id = appt_s.appointment_id
LEFT JOIN services s ON appt_s.service_id = s.service_id;
```

### View 4.2: Thống kê thợ cắt tóc
```sql
CREATE VIEW v_barber_stats AS
SELECT 
    b.barber_id,
    u.full_name AS barber_name,
    b.rating,
    COUNT(DISTINCT a.appointment_id) AS total_appointments,
    SUM(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END) AS completed_appointments,
    AVG(CASE WHEN r.rating IS NOT NULL THEN r.rating ELSE NULL END) AS average_rating,
    COUNT(DISTINCT r.review_id) AS total_reviews
FROM barbers b
JOIN users u ON b.user_id = u.user_id
LEFT JOIN appointments a ON b.barber_id = a.barber_id
LEFT JOIN reviews r ON b.barber_id = r.barber_id
GROUP BY b.barber_id, u.full_name, b.rating;
```

### View 4.3: Doanh thu hàng ngày
```sql
CREATE VIEW v_daily_revenue AS
SELECT 
    DATE(p.created_at) AS revenue_date,
    COUNT(DISTINCT p.appointment_id) AS total_transactions,
    COUNT(DISTINCT p.customer_id) AS total_customers,
    SUM(p.amount) AS total_revenue,
    AVG(p.amount) AS avg_transaction
FROM payments p
WHERE p.status = 'completed'
GROUP BY DATE(p.created_at);
```

---

## 5. STORED PROCEDURES

### Proc 5.1: Tạo slot cho thợ
```sql
DELIMITER //
CREATE PROCEDURE sp_create_barber_slots(
    IN p_barber_id INT,
    IN p_start_date DATE,
    IN p_end_date DATE,
    IN p_slot_duration INT
)
BEGIN
    DECLARE v_current_date DATE;
    DECLARE v_current_time TIME;
    DECLARE v_end_time TIME;
    
    SET v_current_date = p_start_date;
    SET v_current_time = (SELECT working_hours_start FROM barbers WHERE barber_id = p_barber_id);
    SET v_end_time = (SELECT working_hours_end FROM barbers WHERE barber_id = p_barber_id);
    
    WHILE v_current_date <= p_end_date DO
        WHILE v_current_time < v_end_time DO
            INSERT INTO barber_slots (barber_id, slot_date, slot_time, is_available)
            VALUES (p_barber_id, v_current_date, v_current_time, TRUE);
            
            SET v_current_time = ADDTIME(v_current_time, SEC_TO_TIME(p_slot_duration * 60));
        END WHILE;
        
        SET v_current_date = DATE_ADD(v_current_date, INTERVAL 1 DAY);
        SET v_current_time = (SELECT working_hours_start FROM barbers WHERE barber_id = p_barber_id);
    END WHILE;
END //
DELIMITER ;
```

### Proc 5.2: Cập nhật rating thợ
```sql
DELIMITER //
CREATE PROCEDURE sp_update_barber_rating(
    IN p_barber_id INT
)
BEGIN
    DECLARE v_avg_rating DECIMAL(3,2);
    
    SELECT AVG(rating) INTO v_avg_rating
    FROM reviews
    WHERE barber_id = p_barber_id;
    
    UPDATE barbers
    SET rating = IFNULL(v_avg_rating, 5.00)
    WHERE barber_id = p_barber_id;
END //
DELIMITER ;
```

---

## 6. INDEXES STRATEGY

| Table | Column(s) | Type | Reason |
|-------|-----------|------|--------|
| users | email, phone | UNIQUE | Xác định duy nhất người dùng |
| appointments | customer_id, appointment_date | INDEX | Tìm lịch hẹn theo khách hàng |
| appointments | barber_id, appointment_date | INDEX | Kiểm tra slot thợ |
| barber_slots | barber_id, slot_date, slot_time | UNIQUE | Tránh trùng lặp slot |
| payments | status, created_at | INDEX | Lọc thanh toán |
| reviews | barber_id | INDEX | Tính rating thợ |

---

## 7. CONSTRAINTS & BUSINESS RULES

1. **Unique Constraints**:
   - Một thợ không thể có 2 lịch hẹn cùng thời gian
   - Email & Phone duy nhất trên hệ thống

2. **Check Constraints**:
   - Rating phải từ 1-5 sao
   - Giá dịch vụ > 0
   - Thời gian làm việc hợp lệ

3. **Cascade Rules**:
   - Xóa user → xóa lịch hẹn & thanh toán
   - Xóa appointment → xóa thanh toán, review

---

## 8. SAMPLE DATA

```sql
INSERT INTO users (email, phone, full_name, password_hash, role) VALUES
('customer1@gmail.com', '0901234567', 'Nguyễn Văn A', SHA2('password123', 256), 'customer'),
('barber1@gmail.com', '0909876543', 'Trần Văn B', SHA2('password123', 256), 'barber'),
('admin@barber.com', '0919999999', 'Admin User', SHA2('admin123', 256), 'admin');

INSERT INTO barbers (user_id, specialization, years_experience) VALUES
(2, 'Taper Cut, Fade Cut', 5);

INSERT INTO services (service_name, category, price, duration_minutes) VALUES
('Cắt tóc nam', 'haircut', 50000, 30),
('Gội đầu', 'washing', 20000, 15),
('Cạo râu', 'shaving', 30000, 20);
```

---

## 9. PERFORMANCE OPTIMIZATION

1. **Partitioning**: Chia bảng `appointments` theo tháng
2. **Caching**: Cache danh sách services, barbers rating
3. **Archiving**: Di chuyển appointments > 1 năm sang archive table
4. **Query Optimization**: Sử dụng EXPLAIN để phân tích queries

---

## 10. BACKUP & RECOVERY

```bash
# Backup toàn bộ database
mysqldump -u root -p barber_management_db > backup_$(date +%Y%m%d).sql

# Restore từ backup
mysql -u root -p barber_management_db < backup_20240101.sql
```
