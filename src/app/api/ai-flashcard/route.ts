import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const { moduleId, contentHtml } = await req.json();

    if (!contentHtml) {
      return NextResponse.json({ error: "Missing contentHtml" }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
       return NextResponse.json({ error: "Chưa cấu hình GEMINI_API_KEY" }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // Sử dụng model nhẹ và nhanh cho tác vụ trích xuất
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      You are an expert English teacher. I will give you the HTML content of a vocabulary lesson.
      Your task is to extract all the key vocabulary words/phrases taught in this lesson and create a set of flashcards.
      Keep it strictly accurate to the lesson content. Do not invent new words.
      
      Return ONLY a valid JSON object (no markdown, no code block backticks) matching this structure exactly:
      {
        "flashcards": [
          {
            "word": "The English word or phrase",
            "definition": "The Vietnamese meaning",
            "example": "A short, simple English example sentence using the word",
            "options": ["Correct meaning", "Wrong meaning 1", "Wrong meaning 2", "Wrong meaning 3"]
          }
        ]
      }
      The 'options' array MUST contain exactly 4 items in Vietnamese: 1 is the correct 'definition', and 3 are plausible but incorrect distractors. Shuffled randomly.
      
      Lesson HTML Content:
      ${contentHtml}
    `;

    const result = await model.generateContent(prompt);
    let text = result.response.text();
    
    // Clean up potential markdown formatting from AI response
    text = text.replace(/```json/gi, "").replace(/```/g, "").trim();

    let data;
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      console.error("Failed to parse JSON from AI:", text);
      return NextResponse.json({ error: "Dữ liệu AI trả về không hợp lệ" }, { status: 500 });
    }

    if (!data.flashcards || !Array.isArray(data.flashcards)) {
      return NextResponse.json({ error: "Không tìm thấy từ vựng trong bài học" }, { status: 400 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("AI Flashcard Error:", error);
    return NextResponse.json({ error: "Lỗi kết nối AI: " + error.message }, { status: 500 });
  }
}
