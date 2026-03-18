-- ====================================================================
-- BARBER APPOINTMENT MANAGEMENT SYSTEM - DATABASE SETUP SCRIPT
-- Database: barber_management_db
-- MySQL Version: 8.0+
-- Charset: utf8mb4
-- ====================================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS barber_management_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE barber_management_db;

-- ====================================================================
-- TABLE: users
-- ====================================================================
CREATE TABLE IF NOT EXISTS users (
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
    INDEX idx_is_active (is_active),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- TABLE: barbers
-- ====================================================================
CREATE TABLE IF NOT EXISTS barbers (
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
    INDEX idx_rating (rating),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- TABLE: services
-- ====================================================================
CREATE TABLE IF NOT EXISTS services (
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
    INDEX idx_is_active (is_active),
    INDEX idx_service_name (service_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- TABLE: appointments
-- ====================================================================
CREATE TABLE IF NOT EXISTS appointments (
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
    INDEX idx_appointment_time (appointment_time),
    UNIQUE KEY unique_barber_slot (barber_id, appointment_date, appointment_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- TABLE: appointment_services
-- ====================================================================
CREATE TABLE IF NOT EXISTS appointment_services (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- TABLE: barber_slots
-- ====================================================================
CREATE TABLE IF NOT EXISTS barber_slots (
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
    INDEX idx_slot_date (slot_date),
    UNIQUE KEY unique_barber_slot (barber_id, slot_date, slot_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- TABLE: payments
-- ====================================================================
CREATE TABLE IF NOT EXISTS payments (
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
    INDEX idx_created_at (created_at),
    UNIQUE KEY unique_payment (appointment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- TABLE: reviews
-- ====================================================================
CREATE TABLE IF NOT EXISTS reviews (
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
    INDEX idx_rating (rating),
    UNIQUE KEY unique_review (appointment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- TABLE: promotions
-- ====================================================================
CREATE TABLE IF NOT EXISTS promotions (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- TABLE: logs
-- ====================================================================
CREATE TABLE IF NOT EXISTS logs (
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
    INDEX idx_action (action),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- VIEWS
-- ====================================================================

-- View 1: Danh sách lịch hẹn với thông tin đầy đủ
CREATE OR REPLACE VIEW v_appointments_full AS
SELECT 
    a.appointment_id,
    a.customer_id,
    u_customer.full_name AS customer_name,
    u_customer.phone AS customer_phone,
    u_customer.email AS customer_email,
    a.barber_id,
    b.user_id AS barber_user_id,
    u_barber.full_name AS barber_name,
    u_barber.phone AS barber_phone,
    s.service_id,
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

-- View 2: Thống kê thợ cắt tóc
CREATE OR REPLACE VIEW v_barber_stats AS
SELECT 
    b.barber_id,
    u.full_name AS barber_name,
    u.email AS barber_email,
    b.rating,
    COUNT(DISTINCT a.appointment_id) AS total_appointments,
    SUM(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END) AS completed_appointments,
    SUM(CASE WHEN a.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_appointments,
    AVG(CASE WHEN r.rating IS NOT NULL THEN r.rating ELSE NULL END) AS average_rating,
    COUNT(DISTINCT r.review_id) AS total_reviews,
    SUM(p.amount) AS total_earnings
FROM barbers b
JOIN users u ON b.user_id = u.user_id
LEFT JOIN appointments a ON b.barber_id = a.barber_id
LEFT JOIN reviews r ON b.barber_id = r.barber_id
LEFT JOIN payments p ON a.appointment_id = p.appointment_id AND p.status = 'completed'
GROUP BY b.barber_id, u.full_name, u.email, b.rating;

-- View 3: Doanh thu hàng ngày
CREATE OR REPLACE VIEW v_daily_revenue AS
SELECT 
    DATE(p.created_at) AS revenue_date,
    COUNT(DISTINCT p.appointment_id) AS total_transactions,
    COUNT(DISTINCT p.customer_id) AS total_customers,
    SUM(p.amount) AS total_revenue,
    AVG(p.amount) AS avg_transaction
FROM payments p
WHERE p.status = 'completed'
GROUP BY DATE(p.created_at);

-- View 4: Appointments hôm nay
CREATE OR REPLACE VIEW v_appointments_today AS
SELECT 
    a.appointment_id,
    a.customer_id,
    u_customer.full_name AS customer_name,
    a.barber_id,
    u_barber.full_name AS barber_name,
    a.appointment_time,
    a.status,
    a.total_price
FROM appointments a
JOIN users u_customer ON a.customer_id = u_customer.user_id
JOIN barbers b ON a.barber_id = b.barber_id
JOIN users u_barber ON b.user_id = u_barber.user_id
WHERE a.appointment_date = CURDATE()
ORDER BY a.appointment_time;

-- View 5: Available slots cho barber
CREATE OR REPLACE VIEW v_available_slots AS
SELECT 
    bs.slot_id,
    bs.barber_id,
    u.full_name AS barber_name,
    bs.slot_date,
    bs.slot_time,
    CONCAT(bs.slot_date, ' ', bs.slot_time) AS datetime_slot
FROM barber_slots bs
JOIN barbers b ON bs.barber_id = b.barber_id
JOIN users u ON b.user_id = u.user_id
WHERE bs.is_available = TRUE AND bs.slot_date >= CURDATE()
ORDER BY bs.slot_date, bs.slot_time;

-- ====================================================================
-- STORED PROCEDURES
-- ====================================================================

-- Procedure 1: Tạo slot cho thợ
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS sp_create_barber_slots(
    IN p_barber_id INT,
    IN p_start_date DATE,
    IN p_end_date DATE,
    IN p_slot_duration INT
)
BEGIN
    DECLARE v_current_date DATE;
    DECLARE v_current_time TIME;
    DECLARE v_end_time TIME;
    DECLARE v_working_start TIME;
    DECLARE v_working_end TIME;
    
    SELECT working_hours_start, working_hours_end 
    INTO v_working_start, v_working_end 
    FROM barbers 
    WHERE barber_id = p_barber_id;
    
    SET v_current_date = p_start_date;
    
    WHILE v_current_date <= p_end_date DO
        SET v_current_time = v_working_start;
        SET v_end_time = v_working_end;
        
        WHILE ADDTIME(v_current_time, SEC_TO_TIME(p_slot_duration * 60)) <= v_end_time DO
            INSERT IGNORE INTO barber_slots (barber_id, slot_date, slot_time, is_available)
            VALUES (p_barber_id, v_current_date, v_current_time, TRUE);
            
            SET v_current_time = ADDTIME(v_current_time, SEC_TO_TIME(p_slot_duration * 60));
        END WHILE;
        
        SET v_current_date = DATE_ADD(v_current_date, INTERVAL 1 DAY);
    END WHILE;
END //
DELIMITER ;

-- Procedure 2: Cập nhật rating thợ
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS sp_update_barber_rating(
    IN p_barber_id INT
)
BEGIN
    DECLARE v_avg_rating DECIMAL(3,2);
    
    SELECT COALESCE(AVG(rating), 5.00) INTO v_avg_rating
    FROM reviews
    WHERE barber_id = p_barber_id;
    
    UPDATE barbers
    SET rating = v_avg_rating
    WHERE barber_id = p_barber_id;
END //
DELIMITER ;

-- Procedure 3: Cập nhật total appointments của barber
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS sp_update_barber_total_appointments(
    IN p_barber_id INT
)
BEGIN
    UPDATE barbers
    SET total_appointments = (
        SELECT COUNT(*) FROM appointments 
        WHERE barber_id = p_barber_id AND status = 'completed'
    )
    WHERE barber_id = p_barber_id;
END //
DELIMITER ;

-- Procedure 4: Validate promotion code
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS sp_validate_promotion(
    IN p_code VARCHAR(50),
    OUT p_valid BOOLEAN,
    OUT p_discount_type VARCHAR(50),
    OUT p_discount_value DECIMAL(10,2)
)
BEGIN
    SELECT 
        is_active AND CURDATE() BETWEEN valid_from AND valid_to 
            AND (current_usage < usage_limit OR usage_limit IS NULL),
        discount_type,
        discount_value
    INTO p_valid, p_discount_type, p_discount_value
    FROM promotions
    WHERE code = p_code;
    
    IF p_valid IS NULL THEN
        SET p_valid = FALSE;
    END IF;
END //
DELIMITER ;

-- Procedure 5: Complete appointment and update related data
DELIMITER //
CREATE PROCEDURE IF NOT EXISTS sp_complete_appointment(
    IN p_appointment_id INT
)
BEGIN
    DECLARE v_barber_id INT;
    
    -- Get barber_id
    SELECT barber_id INTO v_barber_id FROM appointments WHERE appointment_id = p_appointment_id;
    
    -- Update appointment status
    UPDATE appointments 
    SET status = 'completed' 
    WHERE appointment_id = p_appointment_id;
    
    -- Update barber stats
    CALL sp_update_barber_total_appointments(v_barber_id);
END //
DELIMITER ;

-- ====================================================================
-- TRIGGERS
-- ====================================================================

-- Trigger 1: Auto mark slot as unavailable when appointment created
DELIMITER //
CREATE TRIGGER IF NOT EXISTS trg_mark_slot_unavailable_after_appointment
AFTER INSERT ON appointments
FOR EACH ROW
BEGIN
    UPDATE barber_slots 
    SET is_available = FALSE 
    WHERE barber_id = NEW.barber_id 
    AND slot_date = NEW.appointment_date 
    AND slot_time = NEW.appointment_time;
END //
DELIMITER ;

-- Trigger 2: Auto mark slot as available when appointment cancelled
DELIMITER //
CREATE TRIGGER IF NOT EXISTS trg_mark_slot_available_after_cancel
AFTER UPDATE ON appointments
FOR EACH ROW
BEGIN
    IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
        UPDATE barber_slots 
        SET is_available = TRUE 
        WHERE barber_id = NEW.barber_id 
        AND slot_date = NEW.appointment_date 
        AND slot_time = NEW.appointment_time;
    END IF;
END //
DELIMITER ;

-- Trigger 3: Update barber rating after review
DELIMITER //
CREATE TRIGGER IF NOT EXISTS trg_update_barber_rating_after_review
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
    CALL sp_update_barber_rating(NEW.barber_id);
END //
DELIMITER ;

-- Trigger 4: Log all changes to audit trail
DELIMITER //
CREATE TRIGGER IF NOT EXISTS trg_log_user_changes
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
    INSERT INTO logs (action, entity_type, entity_id, old_data, new_data, description)
    VALUES ('UPDATE', 'user', NEW.user_id, JSON_OBJECT('email', OLD.email, 'full_name', OLD.full_name), 
            JSON_OBJECT('email', NEW.email, 'full_name', NEW.full_name), 
            CONCAT('User profile updated: ', NEW.full_name));
END //
DELIMITER ;

-- ====================================================================
-- SAMPLE DATA
-- ====================================================================

-- Insert sample users
INSERT INTO users (email, phone, full_name, password_hash, role) VALUES
('customer1@example.com', '0901234567', 'Nguyễn Văn A', SHA2('password123', 256), 'customer'),
('customer2@example.com', '0902234567', 'Trần Thị B', SHA2('password123', 256), 'customer'),
('customer3@example.com', '0903234567', 'Lê Văn C', SHA2('password123', 256), 'customer'),
('barber1@example.com', '0909876543', 'Hoàng Văn D', SHA2('barber123', 256), 'barber'),
('barber2@example.com', '0919876543', 'Phạm Văn E', SHA2('barber123', 256), 'barber'),
('admin@example.com', '0919999999', 'Admin User', SHA2('admin123', 256), 'admin');

-- Insert sample barbers
INSERT INTO barbers (user_id, specialization, years_experience, is_available) VALUES
(4, 'Taper Cut, Fade Cut, Modern Style', 5, TRUE),
(5, 'Classic Cut, Beard Styling', 3, TRUE);

-- Insert sample services
INSERT INTO services (service_name, category, price, duration_minutes, is_active, description) VALUES
('Cắt tóc nam cơ bản', 'haircut', 50000, 30, TRUE, 'Cắt tóc cơ bản theo yêu cầu'),
('Cắt tóc fade', 'haircut', 70000, 35, TRUE, 'Cắt tóc kiểu fade hiện đại'),
('Gội đầu', 'washing', 20000, 15, TRUE, 'Gội đầu thư giãn'),
('Cạo râu', 'shaving', 30000, 20, TRUE, 'Cạo râu chuyên nghiệp'),
('Nhuộm tóc', 'dyeing', 150000, 60, TRUE, 'Nhuộm tóc chất lượng'),
('Uốn/Duỗi tóc', 'styling', 100000, 45, TRUE, 'Uốn hoặc duỗi tóc');

-- Insert sample promotions
INSERT INTO promotions (code, discount_type, discount_value, description, valid_from, valid_to, usage_limit, is_active) VALUES
('WELCOME20', 'percentage', 20, 'Khuyến mãi welcome cho khách hàng mới', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), NULL, TRUE),
('SUMMER50K', 'fixed_amount', 50000, 'Giảm 50K cho đơn hàng trên 200K', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 100, TRUE),
('VIP10', 'percentage', 10, 'Giảm 10% cho thành viên VIP', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 365 DAY), NULL, TRUE);

-- ====================================================================
-- INDEXES FOR PERFORMANCE
-- ====================================================================

-- Additional indexes for frequently queried combinations
ALTER TABLE appointments ADD INDEX idx_customer_status (customer_id, status);
ALTER TABLE appointments ADD INDEX idx_barber_status (barber_id, status);
ALTER TABLE payments ADD INDEX idx_customer_date (customer_id, created_at);
ALTER TABLE reviews ADD INDEX idx_barber_rating (barber_id, rating);

-- ====================================================================
-- GRANT PERMISSIONS (if using separate users)
-- ====================================================================

-- Create database user for application
-- CREATE USER 'barber_app'@'localhost' IDENTIFIED BY 'secure_password_123';
-- GRANT ALL PRIVILEGES ON barber_management_db.* TO 'barber_app'@'localhost';
-- FLUSH PRIVILEGES;

-- ====================================================================
-- VERIFICATION QUERIES
-- ====================================================================

-- Verify all tables created
-- SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'barber_management_db';

-- Verify views created
-- SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'barber_management_db' AND TABLE_TYPE = 'VIEW';

-- Verify sample data
-- SELECT * FROM users LIMIT 10;
-- SELECT * FROM barbers;
-- SELECT * FROM services;

-- ====================================================================
-- END OF SETUP SCRIPT
-- ====================================================================
