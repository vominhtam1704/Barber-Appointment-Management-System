-- Sample data for Barber Appointment Management System

-- Reuse this hashed password for every sample user (password: Password@123)
SET @hash := '$2a$10$fA8Fclt3hYaauyy4f1Vgq.xPcr/jMvMK/VGIc1S8EJA9LI.9tinnC';

INSERT INTO `users` (user_id, full_name, email, phone, password_hash, role, is_active, created_at, updated_at) VALUES
(1, 'Admin BarberCraft', 'admin@barbercraft.vn', '0910000000', @hash, 'admin', true, NOW(), NOW()),
(2, 'Minh Hà', 'minh.ha@barbercraft.vn', '0910000001', @hash, 'barber', true, NOW(), NOW()),
(3, 'Lê Thu', 'le.thu@barbercraft.vn', '0910000002', @hash, 'barber', true, NOW(), NOW()),
(4, 'Đặng Phúc', 'dang.phuc@barbercraft.vn', '0910000003', @hash, 'barber', true, NOW(), NOW()),
(5, 'Vũ An', 'vu.an@barbercraft.vn', '0910000004', @hash, 'barber', true, NOW(), NOW()),
(6, 'Bảo Khoa', 'bao.khoa@barbercraft.vn', '0910000005', @hash, 'barber', true, NOW(), NOW()),
(7, 'Quang Khải', 'quang.khai@barbercraft.vn', '0910000006', @hash, 'barber', true, NOW(), NOW()),
(8, 'Trinh Mai', 'trinh.mai@barbercraft.vn', '0910000007', @hash, 'barber', true, NOW(), NOW()),
(9, 'Như Ý', 'nhu.y@barbercraft.vn', '0910000008', @hash, 'barber', true, NOW(), NOW()),
(10, 'Phương Lâm', 'phuong.lam@barbercraft.vn', '0910000009', @hash, 'barber', true, NOW(), NOW()),
(11, 'Tấn Lộc', 'tan.loc@barbercraft.vn', '0910000010', @hash, 'barber', true, NOW(), NOW()),
(12, 'Nguyễn Lan', 'customer01@barbercraft.vn', '0912000012', @hash, 'customer', true, NOW(), NOW()),
(13, 'Trung Khánh', 'customer02@barbercraft.vn', '0912000013', @hash, 'customer', true, NOW(), NOW());

INSERT INTO `barbers` (user_id, specialist, bio, rating, total_appointments, is_available, working_start_time, working_end_time, created_at, updated_at) VALUES
(2, 'Fade & Pompadour', '8 năm sáng tạo fade và pompadour đối với khách hàng cá nhân.', 4.92, 1540, true, '09:00:00', '21:30:00', NOW(), NOW()),
(3, 'Grooming & Beard', 'Chuyên gói grooming kết hợp râu, da cho khách VIP.', 4.88, 1320, true, '10:00:00', '20:30:00', NOW(), NOW()),
(4, 'Creative Tattoo', 'Hair tattoo, undercut kết hợp màu thời thượng.', 4.75,900, true, '12:00:00', '22:00:00', NOW(), NOW()),
(5, 'Classic Crew Cut', 'Phục vụ khách công sở, tidy gọn nhanh.', 4.70, 860, true, '08:30:00', '18:30:00', NOW(), NOW()),
(6, 'Layer & Texture', 'Cắt layer mềm mại cho nữ, điều chỉnh texture.', 4.81, 940, true, '10:00:00', '19:00:00', NOW(), NOW()),
(7, 'Detail Oriented', 'Tỉ mỉ trong từng đường kéo, rất phù hợp lễ cưới.', 4.85, 1180, true, '09:30:00', '20:00:00', NOW(), NOW()),
(8, 'Express Men Cut', 'Slot nhanh cho khách bận rộn, luôn đúng hẹn.', 4.69, 820, true, '08:00:00', '17:00:00', NOW(), NOW()),
(9, 'Luxury Colored', 'Màu thời trang, highlight & balayage.', 4.74, 980, true, '11:00:00', '21:00:00', NOW(), NOW()),
(10, 'Barber Trainer', 'Chuyên huấn luyện thợ mới và barber cho doanh nghiệp.', 4.83, 1120, true, '09:00:00', '18:00:00', NOW(), NOW()),
(11, 'Artistic Blend', 'Chuyên fade 3D, blend màu khối.', 4.76, 1050, true, '10:00:00', '20:30:00', NOW(), NOW());

INSERT INTO `services` (service_name, description, price, duration_minutes, category, is_active, created_at, updated_at) VALUES
('Classic Cut', 'Cắt tóc cổ điển, gội, sấy nhẹ.', 320000, 45, 'Haircut', true, NOW(), NOW()),
('Signature Fade', 'Fade giữa- cao với đường nét nhanh.', 420000, 50, 'Haircut', true, NOW(), NOW()),
('Pompadour Modern', 'Pompadour kết hợp dưỡng tóc.', 470000, 60, 'Haircut', true, NOW(), NOW()),
('Beard Sculpt', 'Tỉa râu, dưỡng da, tạo hình.', 280000, 30, 'Beard', true, NOW(), NOW()),
('Grooming Combo', 'Combo cắt + râu + spa da đầu.', 650000, 90, 'Grooming', true, NOW(), NOW()),
('Color Highlight', 'Highlight & balayage thời thượng.', 950000, 120, 'Color', true, NOW(), NOW()),
('Men Spa', 'Tẩy da chết, dưỡng sau cắt.', 350000, 40, 'Care', true, NOW(), NOW()),
('Express Trim', 'Cắt sạch nhẹ nhàng trong 30 phút.', 250000, 30, 'Haircut', true, NOW(), NOW()),
('Signature Fade + Beard', 'Gói trọn giữa fade và râu.', 520000, 70, 'Grooming', true, NOW(), NOW()),
('Luxury Shampoo', 'Gội bổ sung dầu, massage đầu.', 280000, 35, 'Spa', true, NOW(), NOW());

INSERT INTO `appointments` (appointment_id, customer_id, barber_id, appointment_date, appointment_time, status, notes, total_price, discount_amount, created_at, updated_at) VALUES
(101, 12, 2, '2026-03-25', '15:00:00', 'confirmed', 'Đặt cho giám đốc, cần tới sớm.', 520000, 0, NOW(), NOW()),
(102, 13, 3, '2026-03-26', '10:30:00', 'pending', 'Chuẩn bị bộ grooming cho buổi họp.', 650000, 0, NOW(), NOW()),
(103, 12, 4, '2026-03-27', '14:00:00', 'completed', 'Khách hàng thay đổi phong cách màu mới.', 950000, 0, NOW(), NOW()),
(104, 12, 5, '2026-03-28', '09:30:00', 'cancelled', 'Khách cũ hủy vì bận việc nước ngoài.', 320000, 0, NOW(), NOW()),
(105, 13, 6, '2026-03-29', '17:00:00', 'confirmed', 'Tạo fade mới cho buổi chụp.', 420000, 0, NOW(), NOW()),
(106, 13, 7, '2026-03-30', '11:00:00', 'pending', 'Cắt nhanh sau khi bay.', 250000, 0, NOW(), NOW());

INSERT INTO `appointment_services` (appointment_id, service_id, price_at_time, quantity) VALUES
(101, 9, 520000, 1),
(102, 5, 650000, 1),
(103, 6, 950000, 1),
(104, 1, 320000, 1),
(105, 2, 420000, 1),
(106, 8, 250000, 1);

INSERT INTO `payments` (payment_id, appointment_id, customer_id, amount, payment_method, status, transaction_id, created_at, updated_at) VALUES
(201, 101, 12, 520000, 'online', 'completed', 'ONLINE-AB1234', NOW(), NOW()),
(202, 103, 12, 950000, 'card', 'completed', 'CARD-XY987', NOW(), NOW()),
(203, 105, 13, 420000, 'cash', 'pending', 'CASH-CX221', NOW(), NOW());

INSERT INTO `barber_slots` (barber_id, slot_date, slot_time, is_available, created_at, updated_at) VALUES
(2, '2026-04-01', '09:00:00', true, NOW(), NOW()),
(2, '2026-04-01', '09:30:00', true, NOW(), NOW()),
(2, '2026-04-01', '10:00:00', true, NOW(), NOW()),
(3, '2026-04-01', '10:30:00', true, NOW(), NOW()),
(3, '2026-04-01', '11:00:00', true, NOW(), NOW()),
(4, '2026-04-01', '14:00:00', true, NOW(), NOW()),
(5, '2026-04-02', '09:30:00', true, NOW(), NOW()),
(6, '2026-04-02', '17:00:00', true, NOW(), NOW()),
(7, '2026-04-02', '18:00:00', true, NOW(), NOW()),
(8, '2026-04-03', '08:30:00', true, NOW(), NOW());

INSERT INTO `reviews` (review_id, appointment_id, barber_id, customer_id, rating, comment, created_at, updated_at) VALUES
(301, 103, 4, 12, 5, 'Màu nhuộm được canh chuẩn, thợ rất cẩn trọng.', NOW(), NOW()),
(302, 101, 2, 12, 4, 'Fade mạch lạc, dịch vụ tận tâm, có cả chăm sóc sau nữa.', NOW(), NOW()),
(303, 105, 6, 13, 5, 'Khung giờ chủ động, khách hàng không phải chờ.', NOW(), NOW());
