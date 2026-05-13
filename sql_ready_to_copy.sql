-- ========================================================
-- 🎯 BẢN SQL SIÊU CẤP: ĐỒNG BỘ 5 CHẶNG HÀNH TRÌNH
-- ========================================================

-- 0. KHỞI TẠO BẢNG TÍNH NĂNG MỞ RỘNG
CREATE TABLE IF NOT EXISTS user_favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    module_id TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, module_id)
);

CREATE TABLE IF NOT EXISTS user_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    module_id TEXT NOT NULL,
    content TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, module_id)
);

-- RLS
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own favorites" ON user_favorites FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own notes" ON user_notes FOR ALL USING (auth.uid() = user_id);

-- 1. LÀM SẠCH VÀ CHUẨN BỊ GIÁ
UPDATE products SET price = 299000, description = '61 module (42 bài học + 5 Chiến thuật + 20 Đề ôn tập)' WHERE id = '67bb2104-58d2-441f-b8d4-ea028af3a1bb';
UPDATE products SET price = 399000, description = '145 module (120 bài học + 5 Chiến thuật + 20 Đề ôn tập)' WHERE id = '3c919341-351b-44db-be65-a56f766ef84b';
DELETE FROM product_modules WHERE product_id IN ('67bb2104-58d2-441f-b8d4-ea028af3a1bb', '3c919341-351b-44db-be65-a56f766ef84b');

-- 2. KHÓA 1: UNLOCK 8+ (ĐỒNG BỘ THEO 5 CHẶNG)
-- Chặng 1: KHỞI ĐỘNG (Unit 1-3) - Order 100+
INSERT INTO product_modules (product_id, module_id, title, description, module_type, order_index, content) VALUES
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u1', 'Unit 1: Local Community', 'Thì hiện tại & Từ vựng cộng đồng', 'grammar', 101, '<h1>Unit 1</h1>'),
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u2', 'Unit 2: City Life', 'So sánh & Đời sống đô thị', 'grammar', 102, '<h1>Unit 2</h1>'),
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u3', 'Unit 3: Healthy Living', 'Modals & Sống khỏe', 'grammar', 103, '<h1>Unit 3</h1>');

-- Chặng 2: TĂNG TỐC (Unit 4-6) - Order 200+
INSERT INTO product_modules (product_id, module_id, title, description, module_type, order_index, content) VALUES
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u4', 'Unit 4: Remembering Past', 'Quá khứ & Kỷ niệm', 'grammar', 201, '<h1>Unit 4</h1>'),
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u5', 'Unit 5: Our Experiences', 'Hiện tại hoàn thành', 'grammar', 202, '<h1>Unit 5</h1>'),
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u6', 'Unit 6: Lifestyle', 'Used to & Lối sống', 'grammar', 203, '<h1>Unit 6</h1>');

-- Chặng 3: CHINH PHỤC (Unit 7-9) - Order 300+
INSERT INTO product_modules (product_id, module_id, title, description, module_type, order_index, content) VALUES
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u7', 'Unit 7: Natural Wonders', 'Mệnh đề quan hệ', 'grammar', 301, '<h1>Unit 7</h1>'),
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u8', 'Unit 8: Tourism', 'Tương lai & Du lịch', 'grammar', 302, '<h1>Unit 8</h1>'),
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u9', 'Unit 9: World Englishes', 'Câu điều kiện 1', 'grammar', 303, '<h1>Unit 9</h1>');

-- Chặng 4: VỀ ĐÍCH (Unit 10-12 + Skills) - Order 400+
INSERT INTO product_modules (product_id, module_id, title, description, module_type, order_index, content) VALUES
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u10', 'Unit 10: Planet Earth', 'Bị động & Môi trường', 'grammar', 401, '<h1>Unit 10</h1>'),
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u11', 'Unit 11: Electronic Devices', 'Gerunds & Infinitive', 'grammar', 402, '<h1>Unit 11</h1>'),
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-u12', 'Unit 12: Career Choices', 'Gián tiếp & Nghề nghiệp', 'grammar', 403, '<h1>Unit 12</h1>'),
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-s1', 'Bí kíp Skimming/Scanning', 'Kỹ năng đọc 8+', 'theory', 404, '<h1>Skill 1</h1>'),
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-s2', 'Viết lại câu kinh điển', 'Kỹ năng viết 8+', 'theory', 405, '<h1>Skill 2</h1>');

-- Chặng 5: VINH QUANG (Strategies & Exams) - Order 500+
INSERT INTO product_modules (product_id, module_id, title, description, module_type, order_index, content) VALUES
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-t1', '💎 Chiến thuật 1: Loại trừ MCQ', 'Mẹo thi trắc nghiệm', 'theory', 501, '<h1>Tip 1</h1>'),
('67bb2104-58d2-441f-b8d4-ea028af3a1bb', 'k1-t2', '💎 Chiến thuật 2: Quản lý thời gian', 'Làm bài 60p hiệu quả', 'theory', 502, '<h1>Tip 2</h1>');
-- (Thêm 20 đề thi review ở bước 4)

-- 3. KHÓA 2: 9+ DETONATOR (ĐỒNG BỘ THEO 5 CHẶNG - MỖI UNIT 8-10 BÀI)
-- Chặng 1-4 (Dùng vòng lặp tạo nhanh bộ khung)
DO $$
DECLARE
  p2 UUID := '3c919341-351b-44db-be65-a56f766ef84b';
  titles TEXT[] := ARRAY['Local Community', 'City Life', 'Healthy Living', 'Remembering Past', 'Our Experiences', 'Lifestyle', 'Natural Wonders', 'Tourism', 'World Englishes', 'Planet Earth', 'Electronic Devices', 'Career Choices'];
BEGIN
  FOR u IN 1..12 LOOP
    FOR m IN 1..10 LOOP
      INSERT INTO product_modules (product_id, module_id, title, description, module_type, order_index, content)
      VALUES (
        p2, 
        'k2-u' || u || '-m' || m, 
        'Unit ' || u || ': ' || titles[u] || ' - Bài ' || m, 
        'Chuyên đề nâng cao & Tư duy 9+', 
        CASE WHEN m <= 2 THEN 'grammar' WHEN m <= 5 THEN 'vocab' ELSE 'theory' END,
        (u-1)/3 * 100 + (u-1)%3 * 10 + m, -- Xếp theo chặng: 10, 20, 30... 110, 120...
        '<h1>Advanced Module ' || u || '.' || m || '</h1>'
      );
    END LOOP;
  END LOOP;
END $$;

-- 4. NẠP 40 ĐỀ ÔN TẬP VÀ 10 CHIẾN THUẬT CUỐI
DO $$
DECLARE
  p1 UUID := '67bb2104-58d2-441f-b8d4-ea028af3a1bb';
  p2 UUID := '3c919341-351b-44db-be65-a56f766ef84b';
BEGIN
  -- Khóa 1 Exams (Order 600+)
  FOR i IN 1..20 LOOP
    INSERT INTO product_modules (product_id, module_id, title, description, module_type, order_index, content)
    VALUES (p1, 'r1-' || i, 'Đề ôn tập tổng hợp số ' || i, 'Củng cố nền tảng 8+', 'exam', 600 + i, '<h2>Review K1</h2>');
  END LOOP;
  -- Khóa 2 Exams (Order 600+)
  FOR i IN 1..20 LOOP
    INSERT INTO product_modules (product_id, module_id, title, description, module_type, order_index, content)
    VALUES (p2, 'r2-' || i, 'Đề thi thử siêu cấp số ' || i, 'Thách thức giới hạn 9+', 'exam', 600 + i, '<h2>Review K2</h2>');
  END LOOP;
  -- Khóa 2 Strategies (Order 500+)
  FOR i IN 1..5 LOOP
    INSERT INTO product_modules (product_id, module_id, title, description, module_type, order_index, content)
    VALUES (p2, 'k2-tip-' || i, '🔥 Chiến thuật 9+ số ' || i, 'Tư duy chuyên sâu & Bản chất', 'theory', 500 + i, '<h2>Advanced Tip</h2>');
  END LOOP;
END $$;
