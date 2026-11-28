import React, { useState, useEffect } from 'react';

export const Notepad: React.FC = () => {
  const [content, setContent] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('ai_fanfic_notepad');
    if (saved) setContent(saved);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);
    localStorage.setItem('ai_fanfic_notepad', val);
  };

  return (
    <div className="flex flex-col h-48">
      <textarea
        value={content}
        onChange={handleChange}
        placeholder="Jot down notes, character ideas, or prompts here..."
        className="w-full h-full p-2 rounded bg-[#151515] text-gray-200 text-sm resize-none focus:outline-none"
      />
    </div>
  );
};
