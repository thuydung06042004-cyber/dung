"use client";

import Flashcard from "./lesson/Flashcard";
import ClozeTest from "./lesson/ClozeTest";

interface Props {
  html: string;
}

export default function InteractiveLessonRenderer({ html }: Props) {
  // Regex to match our custom component tags
  // Example: [[FLASHCARD|front:Hello|back:Xin chào|hint:Greet]]
  // Example: [[CLOZE|sentence:I [go] to school|answer:go|explanation:HTĐ]]
  
  const parts = html.split(/(\[\[.*?\]\])/g);

  return (
    <div className="prose prose-lg max-w-none prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tighter prose-p:font-medium prose-p:text-gray-600 prose-strong:font-black prose-strong:text-black">
      {parts.map((part, index) => {
        if (part.startsWith('[[') && part.endsWith(']]')) {
          const content = part.slice(2, -2);
          const [type, ...params] = content.split('|');
          const data: Record<string, string> = {};
          
          params.forEach(param => {
            const [key, value] = param.split(':');
            if (key && value) data[key.trim()] = value.trim();
          });

          if (type === 'FLASHCARD') {
            return (
              <div key={index} className="my-8 flex justify-center">
                <Flashcard 
                  front={data.front} 
                  back={data.back} 
                  hint={data.hint} 
                />
              </div>
            );
          }

          if (type === 'CLOZE') {
            return (
              <ClozeTest 
                key={index}
                sentence={data.sentence}
                answer={data.answer}
                explanation={data.explanation}
              />
            );
          }
        }

        // Static HTML part
        return <div key={index} dangerouslySetInnerHTML={{ __html: part }} />;
      })}
    </div>
  );
}
