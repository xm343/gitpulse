import { useEffect, useState } from 'react';

function parseMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/## (.*)/g, '<h2>$1</h2>')
    .replace(/### (.*)/g, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- (.*)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$&</ul>')
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
}

export default function AISummary({ summary }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={`glass-card-static ai-summary-card ${visible ? 'animate-slide-up' : ''}`}>
      <div className="ai-summary-header">
        <div className="ai-summary-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z"/>
          </svg>
        </div>
        <h3 className="ai-summary-title">AI-Powered Analysis</h3>
        <span className="ai-summary-badge">✨ Auto-generated</span>
      </div>

      <div
        className="ai-summary-content"
        dangerouslySetInnerHTML={{ __html: parseMarkdown(summary) }}
      />
    </div>
  );
}
