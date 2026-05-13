-- ==========================================
-- 1. TỐI ƯU HÓA TRUY VẤN (INDEXES)
-- ==========================================

-- Index cho bảng user_products
CREATE INDEX IF NOT EXISTS idx_user_products_user_id ON user_products(user_id);
CREATE INDEX IF NOT EXISTS idx_user_products_product_id ON user_products(product_id);

-- Index cho bảng orders
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- Index cho bảng products
CREATE INDEX IF NOT EXISTS idx_products_type ON products(product_type);

-- Index cho bảng user_progress
CREATE INDEX IF NOT EXISTS idx_progress_user_product ON user_progress(user_id, product_id);
CREATE INDEX IF NOT EXISTS idx_progress_module_id ON user_progress(module_id);

-- Index cho bảng product_modules
CREATE INDEX IF NOT EXISTS idx_product_modules_product_id ON product_modules(product_id);
CREATE INDEX IF NOT EXISTS idx_product_modules_order ON product_modules(order_index);

-- ==========================================
-- 2. CẤU TRÚC STORAGE LAI (FILE METADATA)
-- ==========================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS file_metadata (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    original_name TEXT NOT NULL,
    size_bytes BIGINT NOT NULL,
    mime_type TEXT,
    storage_provider TEXT DEFAULT 'supabase', -- 'supabase', 'r2', 'b2'
    storage_path TEXT NOT NULL, 
    public_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_file_metadata_provider ON file_metadata(storage_provider);

-- Bật RLS
ALTER TABLE file_metadata ENABLE ROW LEVEL SECURITY;

-- Xử lý Policy cho file_metadata (Idempotent)
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Allow public select on file_metadata" ON file_metadata;
    DROP POLICY IF EXISTS "Allow authenticated insert on file_metadata" ON file_metadata;
END $$;

CREATE POLICY "Allow public select on file_metadata" 
ON file_metadata FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated insert on file_metadata"
ON file_metadata FOR INSERT
WITH CHECK (auth.role() = 'authenticated');


-- ==========================================
-- 3. XỬ LÝ POLICY CHO NOTIFICATIONS (FIX LỖI TRÙNG LẶP)
-- ==========================================

-- Đảm bảo bảng notifications tồn tại trước khi áp dụng policy (nếu cần)
-- Ở đây giả định bảng đã có sẵn từ schema gốc.

DO $$ 
BEGIN
    -- Xóa các policy cũ nếu tồn tại để tránh lỗi "already exists"
    DROP POLICY IF EXISTS "Enable read access for all users" ON notifications;
    DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON notifications;
    DROP POLICY IF EXISTS "Users can view their own notifications" ON notifications;
    DROP POLICY IF EXISTS "Enable read for everyone" ON notifications;
    DROP POLICY IF EXISTS "Users can view public or their own notifications" ON notifications;
    DROP POLICY IF EXISTS "Admin can insert notifications" ON notifications;
END $$;

-- Tạo lại các policy chuẩn cho notifications
-- 1. Cho phép người dùng xem thông báo chung hoặc của chính họ, ADMIN được xem tất cả
CREATE POLICY "Users and admins can view notifications" 
ON notifications FOR SELECT 
USING (
    user_id IS NULL 
    OR auth.uid() = user_id 
    OR EXISTS (
        SELECT 1 FROM user_roles 
        WHERE user_roles.user_id = auth.uid() 
        AND user_roles.role = 'admin'
    )
);

-- 2. Chỉ admin (authenticated) mới được chèn thông báo
CREATE POLICY "Admin can insert notifications" 
ON notifications FOR INSERT 
WITH CHECK (
    auth.role() = 'authenticated' 
    AND EXISTS (
        SELECT 1 FROM user_roles 
        WHERE user_roles.user_id = auth.uid() 
        AND user_roles.role = 'admin'
    )
);

-- ==========================================
-- 4. KIỂM TRA LẠI RLS CHO CÁC BẢNG KHÁC (NẾU CẦN)
-- ==========================================
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
