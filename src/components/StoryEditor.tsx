import React, { useState } from 'react';
import { StoryItem } from '../utils/storage';
import { Trash2, Lightbulb, ThumbsUp, ThumbsDown, RefreshCw } from 'lucide-react';

interface StoryEditorProps {
  items: StoryItem[];
  onChange: (items: StoryItem[]) => void;
}

export const StoryEditor: React.FC<StoryEditorProps> = ({ items, onChange }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const handleEditStart = (item: StoryItem) => {
    setEditingId(item.id);
    setEditText(item.content);
  };

  const handleEditSave = (id: string) => {
    const updated = items.map((i) => (i.id === id ? { ...i, content: editText } : i));
    onChange(updated);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    const updated = items.filter((i) => i.id !== id);
    onChange(updated);
  };

  const handleAddPrompt = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem('prompt') as HTMLTextAreaElement;
    if (!input || !input.value.trim()) return;

    const newItem: StoryItem = {
      id: Date.now().toString(),
      type: 'prompt',
      content: input.value.trim(),
    };
    onChange([...items, newItem]);
    input.value = '';
  };

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const isSummary = item.type === 'summary' || item.content.startsWith('SUMMARY^');
        const isPrompt = item.type === 'prompt';

        return (
          <div
            key={item.id}
            className={`p-3 rounded-lg border relative group ${
              isSummary
                ? 'bg-[#1a2332] border-blue-900/50 text-blue-200'
                : isPrompt
                ? 'bg-[#1e1e1e] border-[#333]'
                : 'bg-[#1a1a1a] border-[#2a2a2a]'
            }`}
          >
            {isSummary && (
              <span className="text-xs font-bold text-blue-400 block mb-1">
                [AI Memory Summary]
              </span>
            )}
            
            {editingId === item.id ? (
              <div className="space-y-2">
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="w-full p-2 rounded bg-[#121212] text-sm text-gray-200 border border-[#444]"
                  rows={3}
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditSave(item.id)}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-xs rounded text-white"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-xs rounded text-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => handleEditStart(item)}
                className="cursor-pointer text-sm whitespace-pre-wrap leading-relaxed"
                title="Click to edit"
              >
                {item.content}
              </div>
            )}

            <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
              <button
                onClick={() => handleDelete(item.id)}
                className="p-1 hover:bg-red-900/40 text-red-400 rounded"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        );
      })}

      {/* Add new user prompt / instruction */}
      <form onSubmit={handleAddPrompt} className="mt-6 flex flex-col gap-2">
        <textarea
          name="prompt"
          placeholder="Type your instruction or story sentence here..."
          rows={3}
          className="w-full p-3 rounded bg-[#181818] border border-[#333] text-sm focus:outline-none focus:border-gray-500"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 bg-[#2a2a2a] hover:bg-[#333] border border-[#444] rounded text-sm text-gray-200 font-medium transition"
          >
            Add Instruction
          </button>
        </div>
      </form>
    </div>
  );
};
