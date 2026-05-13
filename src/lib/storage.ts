import { createClient } from '@/utils/supabase/client';
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

// Cấu hình Cloudflare R2 Client
const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.NEXT_PUBLIC_R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.NEXT_PUBLIC_R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.NEXT_PUBLIC_R2_SECRET_ACCESS_KEY || '',
  },
});

/**
 * Hàm upload file linh hoạt: Tự động chọn giữa Supabase hoặc R2 dựa trên cấu hình
 */
export async function uploadFile(file: File, bucket: string, useR2: boolean = true) {
  const fileName = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`;

  // NẾU DÙNG CLOUDFLARE R2 (Khuyên dùng cho file nặng, PDF, Video)
  if (useR2 && process.env.NEXT_PUBLIC_R2_PUBLIC_URL) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      await r2Client.send(
        new PutObjectCommand({
          Bucket: process.env.NEXT_PUBLIC_R2_BUCKET_NAME,
          Key: `${bucket}/${fileName}`,
          Body: buffer,
          ContentType: file.type,
        })
      );

      // Trả về URL từ Cloudflare R2
      return `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${bucket}/${fileName}`;
    } catch (error) {
      console.error('Lỗi upload lên R2:', error);
      throw error;
    }
  } 
  
  // MẶC ĐỊNH DÙNG SUPABASE STORAGE (Dùng cho file nhỏ, ảnh nhẹ)
  else {
    const supabase = createClient();
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file);

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return publicUrl;
  }
}
