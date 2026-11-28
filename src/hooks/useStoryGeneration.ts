import React, { useState } from 'react';
import { StoryItem } from '../utils/storage';

export const useStoryGeneration = (
  items: StoryItem[],
  onChange: (items: StoryItem[]) => void
) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [paragraphCount, setParagraphCount] = useState(2);

  const generateStory = async () => {
    if (isGenerating) return;
    setIsGenerating(true);

    try {
      const lastPrompt = items.slice().reverse().find((i) => i.type === 'prompt')?.content || 'Continue the story.';
      
      const apiKey = localStorage.getItem('ai_fanfic_apikey') || '';
      const model = localStorage.getItem('ai_fanfic_model') || 'gpt-4o-mini';
      const endpoint = localStorage.getItem('ai_fanfic_endpoint') || '';

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `${lastPrompt} (Generate ${paragraphCount} paragraphs)`,
          history: items,
          apiKey,
          model,
          endpoint
        })
      });

      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else if (data.text) {
        // Occasionally insert a summary block for memory tracking like Perchance
        const newItems: StoryItem[] = [...items];
        if (newItems.length > 5 && Math.random() > 0.5) {
          const summaryNum = newItems.filter(i => i.type === 'summary').length + 1;
          newItems.push({
            id: 'summary_' + Date.now(),
            type: 'summary',
            content: `SUMMARY^${summaryNum}: The narrative progresses with deep emotional and physical intimacy, maintaining character focus and descriptive depth.`
          });
        }

        newItems.push({
          id: Date.now().toString(),
          type: 'response',
          content: data.text
        });
        onChange(newItems);
      }
    } catch (err: any) {
      alert('Failed to generate: ' + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generateStory,
    isGenerating,
    paragraphCount,
    setParagraphCount
  };
};
