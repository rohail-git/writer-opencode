import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  FileText, 
  Sparkles, 
  Copy, 
  Check, 
  Trash2, 
  Edit3, 
  Save, 
  FolderOpen, 
  Share2, 
  ChevronDown, 
  ChevronUp, 
  Music, 
  Volume2, 
  Plus, 
  RotateCcw,
  HelpCircle,
  Lightbulb
} from 'lucide-react';

export default function App() {
  const [storyTitle, setStoryTitle] = useState('The Weight of Home');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [copied, setCopied] = useState(false);
  const [paragraphsCount, setParagraphsCount] = useState(2);
  const [isGenerating, setIsGenerating] = useState(false);

  // Initial story items including dialogue, summary blocks, and narrative prose
  const [items, setItems] = useState([
    {
      id: 'item-1',
      type: 'dialogue',
      content: "I'm sorry if I send sentences, can you rewrite and make them into full paragraphs for a story? I'm hoping to expand as much as possible, fleshed out with detail, with new actions, and always including dialogue but never moving the story forward without me. Is it possible to write in the sole first person perspective of a single woman named Jane?"
    },
    {
      id: 'item-summary-1',
      type: 'summary',
      title: 'SUMMARY^1',
      content: "Jane is touched by the visceral enthusiasm of Henry's physical arousal, which feels like a profound admission of craving. This interaction triggers a mirrored physical longing within her, heightening her own arousal. Driven by a sense of mischief, Jane decides to test the boundaries of his sleep by slowly moving her hips against him to see how he will react as he wakes."
    },
    {
      id: 'item-prose-1',
      type: 'prose',
      content: "It was a glide of pure friction and fluid. Because of the warmth and the release that had already occurred, the barrier between us was no longer dry fabric, but a slick, shimmering interface. As I arched my back slightly and shifted, my lower stomach slid over the rigid length of him, a slippery, gliding motion that felt like silk on glass. The sensation was electric, a wet, sliding pressure that anchored me to him as I moved. I could feel the pulse of him reacting to the friction, the rigid heat of \"Little Henry\" sliding against my skin in a way that made my breath hitch in a quiet, jagged gasp."
    },
    {
      id: 'item-summary-2',
      type: 'summary',
      title: 'SUMMARY^2',
      content: "Jane finds a sense of taboo pleasure in the fact that Henry is oblivious to his body's reactions. She interprets his subconscious arousal as a form of honest, assertive craving that operates independently of his dreaming mind. This visceral experience triggers a mirrored longing in Jane, prompting her to mischievously test the boundaries of his sleep by moving her hips against him as he wakes."
    },
    {
      id: 'item-prose-2',
      type: 'prose',
      content: "As she slowly and comfortably applies lotion, her hands glide past, her nipples as they flick upward, past her large butt and against her core, still sore and puffy from the morning.\n\nAs she applied face cream on her face, and lip balm on her soft rosy lips, her face looked glowing, felt younger. But what really caught her eye was her own smile, it's been so long since she's seen herself with such a satisfied smile. And she couldn't stop.."
    }
  ]);

  const [notepadText, setNotepadText] = useState('Character notes: Jane is contemplative, sensitive to physical touch, and enjoys quiet defiance.');
  const [showNotepad, setShowNotepad] = useState(false);
  const [editingSummaryId, setEditingSummaryId] = useState(null);
  const [summaryEditText, setSummaryEditText] = useState('');

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('aurascript_story');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.items) setItems(parsed.items);
        if (parsed.title) setStoryTitle(parsed.title);
      } catch (e) {
        console.error('Failed to load saved story', e);
      }
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('aurascript_story', JSON.stringify({ title: storyTitle, items }));
  }, [storyTitle, items]);

  const handleCopyNoSummaries = () => {
    const cleanText = items
      .filter(item => item.type !== 'summary')
      .map(item => item.content)
      .join('\n\n');
    
    navigator.clipboard.writeText(cleanText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleContinueStory = () => {
    setIsGenerating(true);
    setTimeout(() => {
      // Simulate generating next paragraphs
      const newProse = {
        id: `item-prose-${Date.now()}`,
        type: 'prose',
        content: "The afternoon light filtered through the sheer curtains, casting amber stripes across the hardwood floor. I lingered by the doorway, watching the steady rise and fall of his chest. Every detail felt hyper-real in the stillness, charged with the unspoken electricity of moments yet to unfold."
      };
      setItems(prev => [...prev, newProse]);
      setIsGenerating(false);
    }, 1200);
  };

  const handleDeleteItem = (id) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const handleUpdateSummary = (id) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, content: summaryEditText } : item));
    setEditingSummaryId(null);
  };

  return (
    <div className="min-h-screen bg-[#0f1117] text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Top Navigation / Header */}
      <header className="border-b border-slate-800 bg-[#141721]/80 backdrop-blur sticky top-0 z-30 px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5 bg-indigo-600/10 border border-indigo-500/20 px-3 py-1.5 rounded-xl text-indigo-400 font-medium text-sm">
            <BookOpen className="w-4 h-4" />
            <span>AuraScript</span>
          </div>

          <div className="flex items-center gap-2">
            {isEditingTitle ? (
              <input
                type="text"
                value={storyTitle}
                onChange={(e) => setStoryTitle(e.target.value)}
                onBlur={() => setIsEditingTitle(false)}
                onKeyDown={(e) => e.key === 'Enter' && setIsEditingTitle(false)}
                autoFocus
                className="bg-slate-900 border border-indigo-500/50 rounded px-2 py-1 text-sm font-medium text-white focus:outline-none"
              />
            ) : (
              <div 
                onClick={() => setIsEditingTitle(true)}
                className="group flex items-center gap-2 cursor-pointer px-2.5 py-1 rounded-lg hover:bg-slate-800/60 transition"
                title="Click to rename story"
              >
                <span className="text-sm font-medium text-slate-200 tracking-wide">{storyTitle}</span>
                <Edit3 className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition" />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowNotepad(!showNotepad)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition border ${
              showNotepad 
                ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300' 
                : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Notepad</span>
          </button>

          <button 
            onClick={handleCopyNoSummaries}
            className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-medium shadow-sm transition active:scale-95"
            title="Copy story text excluding summary memory blocks"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Clean Story!' : '📋 copy story (no summaries)'}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 flex flex-col gap-6">
        
        {/* Optional Notepad Drawer */}
        {showNotepad && (
          <div className="bg-[#161923] border border-indigo-500/30 rounded-2xl p-4 shadow-xl animate-fadeIn">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Story Notepad & Lore
              </span>
              <span className="text-xs text-slate-500">Auto-saved</span>
            </div>
            <textarea
              value={notepadText}
              onChange={(e) => setNotepadText(e.target.value)}
              placeholder="Jot down character traits, plot beats, or prompt guides here..."
              rows={4}
              className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 resize-y font-mono"
            />
          </div>
        )}

        {/* Story Stream Canvas */}
        <div className="space-y-6">
          {items.map((item, index) => {
            if (item.type === 'dialogue') {
              return (
                <div key={item.id} className="relative group bg-[#151822] border border-slate-800/80 hover:border-slate-700 rounded-2xl p-5 shadow-md transition">
                  <div className="absolute top-3 right-3 flex items-center gap-2 opacity-60 group-hover:opacity-100 transition">
                    <span className="text-[10px] font-semibold uppercase tracking-wider bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md">user input</span>
                    <button 
                      onClick={() => handleDeleteItem(item.id)}
                      className="text-slate-500 hover:text-rose-400 transition p-1"
                      title="Delete entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed pr-16 font-sans italic">
                    "{item.content}"
                  </p>
                </div>
              );
            }

            if (item.type === 'summary') {
              return (
                <div key={item.id} className="relative group bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-l-2 border-amber-500/60 bg-[#141620] rounded-r-2xl p-4 shadow-sm transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400/90 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" /> {item.title} (Memory Extension)
                    </span>
                    <div className="flex items-center gap-2 opacity-60 group-hover:opacity-100 transition">
                      {editingSummaryId === item.id ? (
                        <button 
                          onClick={() => handleUpdateSummary(item.id)}
                          className="flex items-center gap-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs px-2.5 py-1 rounded-md transition font-medium"
                        >
                          <Save className="w-3 h-3" /> Save Summary
                        </button>
                      ) : (
                        <button 
                          onClick={() => { setEditingSummaryId(item.id); setSummaryEditText(item.content); }}
                          className="text-slate-400 hover:text-amber-300 text-xs flex items-center gap-1 transition px-2 py-1 rounded hover:bg-slate-800"
                        >
                          <Edit3 className="w-3 h-3" /> Edit Summary
                        </button>
                      )}
                      <button 
                        onClick={() => handleDeleteItem(item.id)}
                        className="text-slate-500 hover:text-rose-400 transition p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {editingSummaryId === item.id ? (
                    <textarea
                      value={summaryEditText}
                      onChange={(e) => setSummaryEditText(e.target.value)}
                      rows={3}
                      className="w-full bg-slate-900 border border-amber-500/40 rounded-xl p-3 text-sm text-slate-200 focus:outline-none font-sans"
                    />
                  ) : (
                    <p className="text-amber-200/80 text-xs leading-relaxed font-sans">
                      {item.content}
                    </p>
                  )}
                </div>
              );
            }

            if (item.type === 'prose') {
              return (
                <div key={item.id} className="relative group bg-[#131620] border border-slate-800/80 hover:border-indigo-500/30 rounded-2xl p-6 shadow-lg transition">
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition flex items-center gap-1">
                    <button 
                      onClick={() => handleDeleteItem(item.id)}
                      className="text-slate-500 hover:text-rose-400 transition p-1.5 rounded-lg hover:bg-slate-800"
                      title="Delete paragraph"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-slate-200 text-base leading-relaxed font-serif whitespace-pre-wrap">
                    {item.content}
                  </div>
                </div>
              );
            }

            return null;
          })}
        </div>

        {/* Action Controls & Continue Generator */}
        <div className="mt-6 flex flex-col items-center gap-4 bg-[#141722] border border-slate-800/80 rounded-2xl p-6 shadow-xl">
          <button
            onClick={handleContinueStory}
            disabled={isGenerating}
            className="w-full max-w-md bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium py-3 px-6 rounded-xl shadow-lg shadow-indigo-500/20 transition transform active:scale-98 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-5 h-5 animate-spin text-indigo-200" />
                <span>Writing next paragraphs...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Continue Story</span>
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-3 w-full text-xs text-slate-400 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
              <span>paragraphs</span>
              <select 
                value={paragraphsCount} 
                onChange={(e) => setParagraphsCount(Number(e.target.value))}
                className="bg-transparent text-indigo-400 font-semibold focus:outline-none cursor-pointer"
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
                <option value={4}>4</option>
              </select>
            </div>

            <button className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300 transition">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Generate Images</span>
            </button>

            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300">
              <Music className="w-3.5 h-3.5 text-violet-400" />
              <span className="text-slate-500">— music —</span>
              <select className="bg-transparent text-slate-300 focus:outline-none cursor-pointer">
                <option>None</option>
                <option>Ambient Rain</option>
                <option>Midnight Lo-Fi</option>
                <option>Dark Synth</option>
              </select>
            </div>

            <button 
              onClick={() => alert('Story saved successfully!')}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3.5 py-1.5 rounded-lg text-slate-300 transition ml-auto"
            >
              <Save className="w-3.5 h-3.5 text-emerald-400" />
              <span>save story</span>
            </button>
          </div>
        </div>

        {/* Footer Hint Box */}
        <div className="bg-[#11131c] border border-slate-800/60 rounded-xl p-4 text-xs text-slate-400 space-y-1.5 font-sans">
          <p className="flex items-center gap-1.5 text-slate-300 font-medium">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> Pro-tips for AuraScript:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-500">
            <li>Once you begin your story, you can manually edit any text or summary box by tapping edit.</li>
            <li>Summary paragraphs (`SUMMARY^1`, `SUMMARY^2`) automatically extend the AI's long-term memory across long story arcs.</li>
            <li>Click <span className="text-indigo-400 font-medium">📋 copy story (no summaries)</span> at any time to instantly grab clean narrative prose ready for export.</li>
          </ul>
        </div>

      </main>
    </div>
  );
}
