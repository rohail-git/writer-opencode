'use client';

import React, { useState, useEffect } from 'react';
import { BookOpen, FileText, Tag, Wrench, Settings as SettingsIcon, Play, Loader2 } from 'lucide-react';
import { Drawer } from '@/components/Drawer';
import { Notepad } from '@/components/Notepad';
import { SettingsModal } from '@/components/SettingsModal';
import { StoryEditor } from '@/components/StoryEditor';
import { MusicPlayer } from '@/components/MusicPlayer';
import { ExportToolbar } from '@/components/ExportToolbar';
import { loadStoriesList, saveStoriesList, loadStoryContent, saveStoryContent, StoryItem } from '@/utils/storage';
import { useStoryGeneration } from '@/hooks/useStoryGeneration';

export default function Home() {
  const [storyTitle, setStoryTitle] = useState('The Weight of Home');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [items, setItems] = useState<StoryItem[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const loaded = loadStoryContent(storyTitle);
    setItems(loaded);
  }, [storyTitle]);

  const handleItemsChange = (newItems: StoryItem[]) => {
    setItems(newItems);
    saveStoryContent(storyTitle, newItems);
  };

  const { generateStory, isGenerating, paragraphCount, setParagraphCount } = useStoryGeneration(
    items,
    handleItemsChange
  );

  return (
    <main className="max-w-2xl mx-auto px-3 py-4 flex flex-col min-h-screen justify-between">
      <div className="space-y-3">
        {/* Top Header Drawers */}
        <div className="grid grid-cols-2 gap-2">
          <Drawer title="stories" icon={<BookOpen size={15} />}>
            <div className="space-y-2">
              <p className="text-xs text-gray-400">Current story: <span className="text-white font-medium">{storyTitle}</span></p>
              <button
                onClick={() => {
                  const title = prompt('Enter new story title:', 'New Story');
                  if (title) {
                    setStoryTitle(title);
                    saveStoriesList([...loadStoriesList(), title]);
                  }
                }}
                className="w-full py-1.5 bg-[#252525] hover:bg-[#333] rounded text-xs text-gray-200"
              >
                + New Story
              </button>
            </div>
          </Drawer>

          <Drawer title="notepad" icon={<FileText size={15} />}>
            <Notepad />
          </Drawer>
        </div>

        {/* Title bar */}
        <div className="flex items-center justify-between bg-[#1e1e1e] border border-[#333] px-3 py-2 rounded">
          {isEditingTitle ? (
            <input
              type="text"
              value={storyTitle}
              onChange={(e) => setStoryTitle(e.target.value)}
              onBlur={() => setIsEditingTitle(false)}
              autoFocus
              className="bg-[#121212] px-2 py-1 rounded text-sm w-full"
            />
          ) : (
            <span
              onClick={() => setIsEditingTitle(true)}
              className="cursor-pointer font-medium text-sm text-gray-200 hover:text-white truncate"
              title="Click to rename story"
            >
              {storyTitle} ...
            </span>
          )}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-1 hover:bg-[#2a2a2a] rounded text-gray-400 hover:text-white ml-2"
            title="Settings & API Keys"
          >
            <SettingsIcon size={16} />
          </button>
        </div>

        {/* Optional Drawers for Tags / Tools */}
        <div className="grid grid-cols-2 gap-2">
          <Drawer title="tags" icon={<Tag size={15} />}>
            <p className="text-xs text-gray-400">Add custom tags or character traits for AI context injection.</p>
          </Drawer>
          <Drawer title="tools" icon={<Wrench size={15} />}>
            <p className="text-xs text-gray-400">Extra AI continuation presets and formatting tools.</p>
          </Drawer>
        </div>

        {/* Story Editor / Output */}
        <StoryEditor items={items} onChange={handleItemsChange} />

        {/* Continue Story Action */}
        <div className="pt-4 flex flex-col items-center gap-3">
          <button
            onClick={generateStory}
            disabled={isGenerating}
            className="w-full py-3 bg-[#2a2a2a] hover:bg-[#333] active:bg-[#383838] border border-[#444] rounded-lg font-semibold text-gray-100 flex items-center justify-center gap-2 shadow-lg transition disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 size={18} className="animate-spin text-blue-400" />
                Generating Story...
              </>
            ) : (
              <>
                <Play size={16} className="text-green-400 fill-current" />
                continue story
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <select
              value={paragraphCount}
              onChange={(e) => setParagraphCount(Number(e.target.value))}
              className="bg-[#1e1e1e] border border-[#333] text-gray-200 rounded px-2 py-1"
            >
              <option value={1}>paragraphs 1</option>
              <option value={2}>paragraphs 2</option>
              <option value={3}>paragraphs 3</option>
              <option value={5}>paragraphs 5</option>
            </select>
          </div>

          <MusicPlayer />
          
          <ExportToolbar
            storyTitle={storyTitle}
            items={items}
            onSave={() => alert(`Story "${storyTitle}" saved successfully to browser storage!`)}
            onLoad={() => {
              const list = loadStoriesList();
              const chosen = prompt(`Select story to load:\n${list.join('\n')}`);
              if (chosen && list.includes(chosen)) {
                setStoryTitle(chosen);
              } else if (chosen) {
                alert('Story not found.');
              }
            }}
          />
        </div>
      </div>

      {/* Footer Instructions Note */}
      <div className="mt-8 pt-4 border-t border-[#222] text-xs text-gray-400 space-y-1.5">
        <p>• Once you begin your story, you can manually edit the text by just tapping in the text box, and this is a good way to control the AI's writing style, since it'll tend to follow the writing style of the previous text.</p>
        <p>• If you scroll up in the story once it has become long, you'll see that some special summary paragraphs have been inserted. Feel free to edit the content of these summaries, but don't move or delete them. They help extend the AI's memory.</p>
        <p>• This page uses your browser/device storage to remember your stories even after you refresh the page.</p>
      </div>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </main>
  );
}
