import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { createClient } from '@/utils/supabase/server';

const ADMIN_EMAIL = 'mskittydaytienganh@gmail.com';
const FREE_PDF_URL = process.env.FREE_EXAM_PDF_URL || '[LINK_TAI_PDF]';

// Tạo Gmail SMTP transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: ADMIN_EMAIL,
    pass: process.env.GMAIL_APP_PASSWORD, // App Password 16 ký tự
  },
});

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function buildEmailHTML(name: string, province: string): string {
  const greeting = name ? `Xin chào <strong>${name}</strong>` : 'Xin chào bạn';
  const provinceText = province
    ? `đề thi thử <strong>${province}</strong>`
    : 'đề thi thử tuyển sinh vào lớp 10';

  return `<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 16px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border:2px solid #000;max-width:600px;width:100%;">

  <!-- HEADER vàng -->
  <tr>
    <td style="background:#FFD700;border-bottom:2px solid #000;padding:28px 40px;">
      <p style="margin:0 0 6px;font-size:10px;font-weight:900;letter-spacing:4px;text-transform:uppercase;color:rgba(0,0,0,0.5);">MS KITTY ENGLISH</p>
      <h1 style="margin:0;font-size:26px;font-weight:900;text-transform:uppercase;letter-spacing:-0.5px;color:#000;line-height:1.2;">
        ĐỀ THI THỬ<br/><span style="color:#FF3000;">MIỄN PHÍ</span> ĐÃ SẴN SÀNG!
      </h1>
    </td>
  </tr>

  <!-- BODY -->
  <tr>
    <td style="padding:36px 40px;">
      <p style="margin:0 0 14px;font-size:16px;color:#333;line-height:1.6;">${greeting}! 🎉</p>
      <p style="margin:0 0 20px;font-size:15px;color:#555;line-height:1.7;">
        Cảm ơn bạn đã đăng ký nhận ${provinceText} miễn phí từ <strong>Ms Kitty English</strong>.
        Đây là bộ đề được chọn lọc kỹ lưỡng, sát cấu trúc đề thi chính thức — kèm đáp án chi tiết.
      </p>

      <!-- NÚT TẢI PDF -->
      <table cellpadding="0" cellspacing="0" style="margin:24px 0;">
        <tr>
          <td style="background:#FF3000;border:2px solid #000;">
            <a href="${FREE_PDF_URL}" target="_blank"
               style="display:inline-block;padding:16px 36px;font-size:14px;font-weight:900;text-transform:uppercase;letter-spacing:2px;color:#fff;text-decoration:none;">
              📥 TẢI ĐỀ THI TẠI ĐÂY
            </a>
          </td>
        </tr>
      </table>

      <p style="margin:0 0 6px;font-size:12px;color:#999;">Nếu nút không hoạt động, copy link này vào trình duyệt:</p>
      <p style="margin:0 0 28px;font-size:12px;color:#FF3000;word-break:break-all;">${FREE_PDF_URL}</p>

      <!-- GIỚI THIỆU SẢN PHẨM -->
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td style="border-top:2px solid #eee;padding-top:24px;">
            <p style="margin:0 0 10px;font-size:11px;font-weight:900;letter-spacing:3px;text-transform:uppercase;color:#bbb;">
              BỘ TÀI LIỆU ĐẦY ĐỦ CỦA MS KITTY
            </p>
            <ul style="margin:0 0 20px;padding-left:20px;color:#555;font-size:14px;line-height:2.2;">
              <li>📚 <strong>15 chuyên đề ngữ pháp</strong> — từ cơ bản đến nâng cao</li>
              <li>📝 <strong>30 chủ đề từ vựng</strong> — kèm flashcard &amp; bài tập</li>
              <li>📄 <strong>Bộ 30 đề thi thử</strong> theo từng tỉnh thành</li>
              <li>🎯 <strong>Chiến thuật làm bài</strong> &amp; lộ trình 8 tuần</li>
            </ul>
            <table cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#000;border:2px solid #000;">
                  <a href="https://kittyenglish.com" target="_blank"
                     style="display:inline-block;padding:12px 28px;font-size:12px;font-weight:900;text-transform:uppercase;letter-spacing:2px;color:#fff;text-decoration:none;">
                    XEM TOÀN BỘ TÀI LIỆU →
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>

  <!-- FOOTER -->
  <tr>
    <td style="background:#000;padding:20px 40px;border-top:2px solid #000;">
      <p style="margin:0 0 4px;font-size:10px;font-weight:900;letter-spacing:3px;text-transform:uppercase;color:rgba(255,255,255,0.4);">MS KITTY ENGLISH</p>
      <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.5);">
        Liên hệ: ${ADMIN_EMAIL} | Bạn nhận email này vì đã đăng ký tải đề miễn phí.
      </p>
    </td>
  </tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

export async function POST(req: NextRequest) {
  try {
    const { email, name = '', province = '' } = await req.json();

    // 1. Validate
    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ success: false, message: 'Email không hợp lệ!' }, { status: 400 });
    }

    const supabase = await createClient();

    // 2. Kiểm tra lead cũ (rate limit)
    const { data: existing } = await supabase
      .from('leads')
      .select('id, sent_count, last_sent_at')
      .eq('email', email)
      .single();

    if (existing) {
      const lastSent = existing.last_sent_at ? new Date(existing.last_sent_at) : null;
      const now = new Date();
      const sameDay = lastSent &&
        lastSent.toDateString() === now.toDateString();

      if (sameDay && existing.sent_count >= 2) {
        return NextResponse.json({
          success: false,
          message: 'Bạn đã nhận đề 2 lần hôm nay. Hãy kiểm tra hộp thư (kể cả Spam) hoặc thử lại ngày mai!'
        }, { status: 429 });
      }
    }

    // 3. Gửi email qua Gmail SMTP
    await transporter.sendMail({
      from: `"Ms Kitty English" <${ADMIN_EMAIL}>`,
      to: email,
      bcc: ADMIN_EMAIL,
      subject: 'ĐỀ THI THỬ MIỄN PHÍ - MS KITTY ENGLISH 🎁',
      html: buildEmailHTML(name, province),
    });

    // 4. Upsert leads
    const now = new Date().toISOString();
    if (existing) {
      const lastSent = existing.last_sent_at ? new Date(existing.last_sent_at) : null;
      const sameDay = lastSent && new Date(lastSent).toDateString() === new Date().toDateString();
      await supabase.from('leads').update({
        sent_count: sameDay ? existing.sent_count + 1 : 1,
        last_sent_at: now,
      }).eq('id', existing.id);
    } else {
      await supabase.from('leads').insert([{
        email,
        name: name || null,
        province: province || null,
        source: 'homepage_freepdf',
        sent_count: 1,
        last_sent_at: now,
      }]);
    }

    return NextResponse.json({
      success: true,
      message: 'Đề thi đã được gửi! Vui lòng kiểm tra email (kể cả hộp thư Spam).'
    });

  } catch (err: any) {
    console.error('Email error:', err);
    return NextResponse.json({
      success: false,
      message: 'Lỗi gửi email. Vui lòng thử lại sau!'
    }, { status: 500 });
  }
}
