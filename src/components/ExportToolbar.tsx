import React from 'react';
import { StoryItem } from '../utils/storage';
import { Save, FolderOpen, Share2, Copy } from 'lucide-react';

interface ExportToolbarProps {
  storyTitle: string;
  items: StoryItem[];
  onSave: () => void;
  onLoad: () => void;
}

export const ExportToolbar: React.FC<ExportToolbarProps> = ({ storyTitle, items, onSave, onLoad }) => {
  const handleCopyNoSummaries = () => {
    const text = items
      .filter((i) => i.type !== 'summary' && !i.content.startsWith('SUMMARY^'))
      .map((i) => i.content)
      .join('\n\n');
    navigator.clipboard.writeText(text);
    alert('Story copied to clipboard (without summaries)!');
  };

  const handleShare = () => {
    const text = items.map((i) => i.content).join('\n\n');
    if (navigator.share) {
      navigator.share({ title: storyTitle, text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      alert('Story text copied to clipboard for sharing!');
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
      <button
        onClick={onSave}
        className="flex items-center gap-1 px-3 py-1.5 bg-[#252525] hover:bg-[#333] border border-[#444] rounded text-xs font-medium text-gray-200 transition"
      >
        <Save size={14} /> save story
      </button>
      <button
        onClick={onLoad}
        className="flex items-center gap-1 px-3 py-1.5 bg-[#252525] hover:bg-[#333] border border-[#444] rounded text-xs font-medium text-gray-200 transition"
      >
        <FolderOpen size={14} /> load
      </button>
      <button
        onClick={handleShare}
        className="flex items-center gap-1 px-3 py-1.5 bg-[#252525] hover:bg-[#333] border border-[#444] rounded text-xs font-medium text-gray-200 transition"
      >
        <Share2 size={14} /> share
      </button>
      <button
        onClick={handleCopyNoSummaries}
        className="flex items-center gap-1 px-3 py-1.5 bg-[#252525] hover:bg-[#333] border border-[#444] rounded text-xs font-medium text-gray-200 transition"
        title="Copy story text excluding AI summary blocks"
      >
        <Copy size={14} /> copy story (no summaries)
      </button>
    </div>
  );
};
