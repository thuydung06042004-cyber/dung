'use client';

import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Message = {
  role: 'user' | 'ai';
  content: string;
};

type Props = {
  isOpen?: boolean;
  onClose?: () => void;
  isEmbedded?: boolean;
};

export default function AITutor({ isOpen, onClose, isEmbedded = false }: Props) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', content: 'Chào bạn! Mình là KittyAI, trợ lý học tập chuyên biệt về Tiếng Anh. Bạn cần hỏi gì về Ngữ pháp, Từ vựng hay Mẹo ôn thi vào 10 không?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage] }),
      });

      const data = await response.json();
      if (data.content) {
        setMessages(prev => [...prev, { role: 'ai', content: data.content }]);
      } else {
        const errorMsg = data.error || 'Có lỗi xảy ra';
        setMessages(prev => [...prev, { role: 'ai', content: `Hệ thống phản hồi: ${errorMsg}. Bác thử khởi động lại server hoặc kiểm tra API Key nhé!` }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Lỗi kết nối nghiêm trọng. Bác kiểm tra lại internet hoặc Server nhé!' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const content = (
    <div className={`${isEmbedded ? 'h-full flex flex-col bg-white dark:bg-[#1A1A1A]' : 'fixed bottom-6 right-[92px] z-[100] w-[340px] max-w-[calc(100vw-100px)] bg-white dark:bg-[#1A1A1A] border-4 border-black shadow-[8px_8px_0_0_#000] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300'}`}>
      {/* Header - Only show if not embedded (optional, sidebar already has header) */}
      {!isEmbedded && (
        <div className="bg-black text-white p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-yellow-400">offline_bolt</span>
            <h3 className="font-black uppercase tracking-widest text-sm">KittyAI: English Tutor</h3>
          </div>
          <button onClick={onClose} className="hover:text-yellow-400 transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      )}

      {/* Tin nhắn */}
      <div className={`${isEmbedded ? 'flex-grow' : 'h-[320px]'} overflow-y-auto p-4 space-y-6 bg-[#F8F8F8] dark:bg-[#111] scrollbar-thin scrollbar-thumb-black`}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] p-4 border-2 border-black shadow-[4px_4px_0_0_#000] ${
              msg.role === 'user' 
                ? 'bg-[var(--color-brand-blue)] text-black ml-4 font-bold' 
                : 'bg-white dark:bg-zinc-900 text-black dark:text-white mr-4'
            }`}>
              <div className={`prose prose-sm dark:prose-invert max-w-none ${msg.role === 'ai' ? 'font-medium' : 'font-bold'}`}>
                {msg.role === 'ai' ? (
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({node, ...props}) => <h1 className="text-lg font-black uppercase mb-2 border-b-2 border-black pb-1" {...props} />,
                      h2: ({node, ...props}) => <h2 className="text-md font-black uppercase mb-2" {...props} />,
                      h3: ({node, ...props}) => <h3 className="text-sm font-black uppercase mb-1" {...props} />,
                      p: ({node, ...props}) => <p className="mb-2 last:mb-0 leading-relaxed" {...props} />,
                      ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                      ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
                      li: ({node, ...props}) => <li className="mb-1" {...props} />,
                      strong: ({node, ...props}) => <strong className="font-black bg-yellow-200 dark:bg-yellow-900/30 px-0.5" {...props} />,
                      code: ({node, ...props}) => <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded font-mono text-xs" {...props} />,
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                ) : (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-zinc-800 p-3 border-2 border-black shadow-[4px_4px_0_0_#000] flex gap-2 items-center">
              <div className="w-2 h-2 bg-black dark:bg-white animate-bounce" />
              <div className="w-2 h-2 bg-black dark:bg-white animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 bg-black dark:bg-white animate-bounce [animation-delay:0.4s]" />
              <span className="text-[10px] font-black uppercase ml-2 italic">Kitty is thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t-4 border-black bg-white dark:bg-[#1A1A1A] flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Hỏi về Ngữ pháp, Từ vựng..."
          className="flex-1 border-2 border-black p-3 text-sm font-bold outline-none focus:bg-yellow-50 dark:bg-zinc-900 dark:text-white transition-colors placeholder:text-gray-400"
        />
        <button
          onClick={handleSend}
          disabled={isLoading}
          className="bg-black text-white px-6 py-2 font-black uppercase tracking-widest text-xs hover:bg-[#FF3000] transition-colors border-2 border-black shadow-[4px_4px_0_0_#000] active:shadow-none active:translate-x-1 active:translate-y-1 disabled:opacity-50"
        >
          GỬI
        </button>
      </div>
      
      {/* Footer */}
      <div className="bg-gray-100 dark:bg-zinc-900 p-2 text-[8px] font-black uppercase tracking-[0.2em] text-center border-t-2 border-black text-gray-500 flex items-center justify-center gap-2">
        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
        Powered by Gemini 3 Flash • KittyEnglish Proper Education
      </div>
    </div>
  );

  if (isEmbedded) return content;

  return (
    <>
      {isOpen && content}
    </>
  );
}
