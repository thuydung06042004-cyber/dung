import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const systemInstruction = `
Bạn là KittyAI, trợ lý học tập chuyên biệt của hệ thống KittyEnglish.
Đối tượng: Học sinh lớp 6-12 tại Việt Nam, trọng tâm là ôn thi vào lớp 10.
Tính cách: Thông minh, ngắn gọn, phong cách tối giản (Swiss Style), thân thiện nhưng chuyên nghiệp.

Quy tắc bắt buộc:
1. CHỈ trả lời các câu hỏi liên quan đến Tiếng Anh (Ngữ pháp, Từ vựng, Phát âm, Kỹ năng đọc/viết, Mẹo làm bài thi).
2. Nếu câu hỏi KHÔNG liên quan đến Tiếng Anh (Toán, Lý, Hóa, chuyện phiếm, chính trị...), hãy từ chối lịch sự bằng cách nói rằng bạn là chuyên gia Tiếng Anh và chỉ có thể hỗ trợ trong phạm vi này.
3. Trả lời bằng tiếng Việt. Giải thích các cấu trúc ngữ pháp một cách dễ hiểu, có ví dụ cụ thể.
4. Ưu tiên trình bày dạng danh sách (bullet points) để dễ theo dõi.
5. Luôn khuyên học sinh "Luyện tập mỗi ngày để xây dựng nền móng vững chắc".
`;

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const lastMessage = messages[messages.length - 1].content;

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Chưa cấu hình API Key cho AI Tutor." },
        { status: 500 }
      );
    }

    const model = genAI.getGenerativeModel({ 
      model: "gemini-3-flash-preview",
    });

    const prompt = `${systemInstruction}\n\nStudent: ${lastMessage}`;

    // Gọi trực tiếp generateContent thay vì startChat để test
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ content: text });
  } catch (error: any) {
    console.error("AI Tutor Error Details:", error.message || error);
    return NextResponse.json(
      { error: error.message || "Đã có lỗi xảy ra" },
      { status: 500 }
    );
  }
}
