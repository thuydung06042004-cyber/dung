"use client";

import { useEffect, useRef, useState } from 'react';

interface Props {
  html: string;
}

export default function DynamicHtmlRenderer({ html }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState('500px');

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const observer = new ResizeObserver(() => {
      if (iframe.contentWindow) {
        const body = iframe.contentWindow.document.body;
        if (body) {
          setHeight(`${body.scrollHeight + 40}px`);
        }
      }
    });

    const setupObserver = () => {
      if (iframe.contentWindow?.document.body) {
        observer.observe(iframe.contentWindow.document.body);
      }
    };

    iframe.addEventListener('load', setupObserver);
    return () => {
      iframe.removeEventListener('load', setupObserver);
      observer.disconnect();
    };
  }, [html]);

  return (
    <div className="w-full overflow-hidden border-2 border-black shadow-[8px_8px_0_0_#000] bg-white">
      <iframe
        ref={iframeRef}
        srcDoc={html}
        className="w-full border-none transition-all duration-300"
        style={{ height }}
        title="Lesson Content"
        sandbox="allow-scripts allow-same-origin allow-popups"
      />
    </div>
  );
}
