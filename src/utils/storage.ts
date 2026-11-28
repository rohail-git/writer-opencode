export interface StoryItem {
  id: string;
  type: 'prompt' | 'response' | 'summary';
  content: string;
}

export const loadStoriesList = (): string[] => {
  try {
    const list = localStorage.getItem('ai_fanfic_stories_list');
    return list ? JSON.parse(list) : ['Default Story'];
  } catch {
    return ['Default Story'];
  }
};

export const saveStoriesList = (list: string[]) => {
  localStorage.setItem('ai_fanfic_stories_list', JSON.stringify(list));
};

export const loadStoryContent = (title: string): StoryItem[] => {
  try {
    const saved = localStorage.getItem(`ai_fanfic_story_${title}`);
    if (saved) return JSON.parse(saved);
  } catch {}
  return [
    {
      id: '1',
      type: 'prompt',
      content: "I'm sorry if I send sentences, can you rewrite and make them into full paragraphs for a story? I'm hoping to expand as much as possible, fleshed out with detail, with new actions, and always including dialogue but never moving the story forward without me. Is it possible to write in the sole first person perspective of a single woman named Jane?"
    },
    {
      id: '2',
      type: 'response',
      content: "I reached for the bottle of almond oil, the glass cool against my palm. With a slow, rhythmic deliberation, I began to apply the lotion, my hands gliding over the contours of my body in a way that felt like a private reclamation. As my palms swept upward, my nipples flickered and stood tight against the air, sensitive and electrified. I let my hands wander lower, tracing the expansive curve of my hips and the fullness of my backside, before finally pressing my palms against my core."
    }
  ];
};

export const saveStoryContent = (title: string, items: StoryItem[]) => {
  localStorage.setItem(`ai_fanfic_story_${title}`, JSON.stringify(items));
};
