/* ============================================================
   Writer's Studio — app.js (Complete Interactive Fiction Studio)
   ============================================================ */

(function () {
  'use strict';

  // --- Constants & Defaults ---
  const STORAGE_KEY = 'writers_studio_stories_v1';
  const SETTINGS_KEY = 'writers_studio_settings_v1';
  const TRACKS_KEY = 'writers_studio_tracks_v1';

  const DEFAULT_SETTINGS = {
    apiUrl: 'https://integrate.api.nvidia.com/v1',
    apiKey: '',
    model: 'meta/llama-3.1-405b-instruct',
    temperature: 0.8,
    maxTokens: 2048,
    summaryInterval: 3,
    demoMode: true,
    theme: 'pitch-black',
    imageEndpoint: '',
    imageModel: 'dall-e-3',
    wordCountGoal: 50000
  };

  const BUILTIN_TRACKS = [
    { name: 'Rain & Vinyl (Synth)', type: 'synth', preset: 'rain-vinyl' },
    { name: 'Midnight Piano Pad', type: 'synth', preset: 'midnight-piano' },
    { name: 'Deep Space Hum', type: 'synth', preset: 'deep-space' },
    { name: 'Cyberpunk Rain', type: 'synth', preset: 'cyberpunk-rain' }
  ];

  const TEMPLATE_STORAGE_KEY = 'writers_studio_templates_v1';

  const PRESET_PROMPTS = {
    fantasy: {
      title: 'The Obsidian Spire',
      system: 'Write in a rich, immersive fantasy style with deep sensory details. Focus on atmosphere, ancient magic, and character interiority. Third-person limited.',
      prompt: 'A cold mist wreathed the base of the Obsidian Spire as Lyra reached for the rusted iron knocker.'
    },
    noir: {
      title: 'Neon Shadows',
      system: 'Hardboiled noir detective fiction. Gritty prose, cynical voice, rain-slicked neon streets, punchy metaphors. First-person POV.',
      prompt: 'The rain came down like cold nails, washing away the blood in the gutter outside Club Sin.'
    },
    scifi: {
      title: 'Station Horizon',
      system: 'Hard sci-fi atmosphere, technical realism mixed with eerie solitude in deep space. Third-person omniscient.',
      prompt: 'The gravity ring shuddered with a deep, hydraulic thrum as Sector 4 lost primary life support.'
    },
    romance: {
      title: 'Notes by Candlelight',
      system: 'Emotional depth, romantic tension, rich psychological nuances, and beautiful lyrical prose.',
      prompt: 'The parchment trembled slightly in her fingers across the flickering candlelight.'
    },
    horror: {
      title: 'The Hollow Woods',
      system: 'Psychological horror, mounting dread, unsettling sensory details, slow-burn atmospheric tension.',
      prompt: 'The compass needle spun wildly, pointing not north, but straight down into the black peat.'
    },
    literary: {
      title: 'The Last Train Home',
      system: 'Literary fiction. Precise, evocative language, profound emotional observations, nuanced character studies.',
      prompt: 'Station platforms at dawn always smelled of damp coal dust and lost time.'
    }
  };

  // --- Application State ---
  let settings = loadSettings();
  let stories = loadStories();
  let currentStoryId = null;
  let customTracks = loadCustomTracks();
  let allTracks = [...BUILTIN_TRACKS, ...customTracks];
  let currentTrackIndex = 0;
  let isLooping = false;
  let isMusicPlaying = false; // Track play/pause state

  // Audio state
  let audioCtx = null;
  let synthGainNode = null;
  let synthIntervals = [];
  let audioElement = null; // For URL-based tracks

  // AI Generation & Undo state
  let isGenerating = false;
  let abortController = null;
  let generationsSinceSummary = 0;

  // Notepad state per tab
  let notepadTabs = { characters: '', worldbuilding: '', plot: '' };

  // Find/Replace state
  let findMatches = [];
  let currentFindIndex = -1;

  // Auto-save indicator timer
  let autosaveIndicatorTimer = null;

  // --- DOM Elements Cache ---
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);

  const els = {
    storiesList: $('#stories-list'),
    storyTitle: $('#story-title'),
    systemPrompt: $('#system-prompt'),
    storyEditor: $('#story-editor'),
    wordCount: $('#word-count'),
    steerInput: $('#steer-input'),
    paragraphCount: $('#paragraph-count'),
    trackSelect: $('#track-select'),
    toastContainer: $('#toast-container'),
    // Modals
    modalStories: $('#modal-stories'),
    modalNotepad: $('#modal-notepad'),
    modalTags: $('#modal-tags'),
    modalTools: $('#modal-tools'),
    modalImages: $('#modal-images'),
    modalAddTrack: $('#modal-add-track'),
    modalNewStory: $('#modal-new-story'),
    modalShare: $('#modal-share'),
    // Dropdowns
    dropdownTitle: $('#dropdown-title'),
    dropdownTheme: $('#dropdown-theme'),
    dropdownPreset: $('#dropdown-preset'),
    // Notepad
    notepadCharacters: $('#notepad-characters'),
    notepadWorldbuilding: $('#notepad-worldbuilding'),
    notepadPlot: $('#notepad-plot'),
    // Tags
    tagsDisplay: $('#tags-display'),
    tagInput: $('#tag-input'),
    // Tools API fields
    apiUrl: $('#api-url'),
    apiKey: $('#api-key'),
    modelName: $('#model-name'),
    temperature: $('#temperature'),
    tempValue: $('#temp-value'),
    maxTokens: $('#max-tokens'),
    summaryInterval: $('#summary-interval'),
    wordCountGoal: $('#word-count-goal'),
    demoMode: $('#demo-mode'),
    findInput: $('#find-input'),
    replaceInput: $('#replace-input'),
    statsGrid: $('#stats-grid'),
    // Image modal
    imagePrompt: $('#image-prompt'),
    imageEndpoint: $('#image-endpoint'),
    imageModel: $('#image-model'),
    imageResult: $('#image-result'),
    generatedImage: $('#generated-image'),
    // New story
    newStoryTitle: $('#new-story-title'),
    // Add track
    trackName: $('#track-name'),
    trackUrl: $('#track-url'),
    // Music player
    btnPlayPause: $('#btn-play-pause'),
    musicVolume: $('#music-volume'),
    // Manual summary
    btnManualSummary: $('#btn-manual-summary'),
    // Auto-save indicator
    autosaveIndicator: $('#autosave-indicator'),
    // Footer stats
    footerStats: $('#footer-stats')
  };

  // --- Initialization ---
  function init() {
    applyTheme(settings.theme);
    populateSettingsForm();
    populateTrackSelect();
    els.musicVolume.value = 30; // Default volume

    if (stories.length === 0) {
      createNewStory('Untitled Story', PRESET_PROMPTS.fantasy.system, PRESET_PROMPTS.fantasy.prompt);
    } else {
      currentStoryId = stories[0].id;
    }

    loadCurrentStoryToUI();
    bindEvents();
    updateWordCount();
    updateAutosaveIndicator('saved');
    updateSteerCharCount();
  }

  // --- Storage Helpers ---
  function loadSettings() {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  function saveSettingsToStorage() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  function loadStories() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    // Default initial story
    return [{
      id: generateId(),
      title: 'The Obsidian Spire',
      systemPrompt: PRESET_PROMPTS.fantasy.system,
      tags: ['Fantasy', 'Epic', 'Mystery'],
      notepad: 'Characters:\n- Lyra: Rogue scholar with an obsidian amulet.\n\nWorld:\n- The Spire stands at the edge of the Shattered Wastes.',
      content: PRESET_PROMPTS.fantasy.prompt,
      undoHistory: [],
      redoHistory: [],
      generationsCount: 0,
      updatedAt: Date.now()
    }];
  }

  function saveStoriesToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stories));
  }

  function loadCustomTracks() {
    try {
      const saved = localStorage.getItem(TRACKS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  function saveCustomTracks() {
    localStorage.setItem(TRACKS_KEY, JSON.stringify(customTracks));
  }

  function generateId() {
    return 'story_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }

  // --- Story Management ---
  function getCurrentStory() {
    return stories.find(s => s.id === currentStoryId) || stories[0];
  }

  function createNewStory(title = 'Untitled Story', system = '', content = '') {
    const newStory = {
      id: generateId(),
      title,
      systemPrompt: system || 'Write in third-person limited, past tense. Expand beats into rich, sensory paragraphs.',
      tags: ['Fiction'],
      notepad: '',
      content,
      undoHistory: [],
      redoHistory: [],
      generationsCount: 0,
      updatedAt: Date.now(),
      scrollTop: 0
    };
    stories.unshift(newStory);
    currentStoryId = newStory.id;
    saveStoriesToStorage();
    loadCurrentStoryToUI();
    showToast('Created new story', 'success');
  }

  function saveScrollPosition() {
    const story = getCurrentStory();
    if (story) {
      story.scrollTop = els.storyEditor.scrollTop;
    }
  }

  function loadCurrentStoryToUI() {
    const story = getCurrentStory();
    if (!story) return;

    // Save previous story's scroll position
    saveScrollPosition();

    els.storyTitle.textContent = story.title;
    els.systemPrompt.value = story.systemPrompt || '';
    
    // Load notepad tabs
    notepadTabs = story.notepadTabs || { characters: '', worldbuilding: '', plot: '' };
    els.notepadCharacters.value = notepadTabs.characters || '';
    els.notepadWorldbuilding.value = notepadTabs.worldbuilding || '';
    els.notepadPlot.value = notepadTabs.plot || '';
    
    renderStoryContent(story.content);
    renderTags(story.tags || []);
    updateWordCount();
    updateUndoRedoButtons();

    // Restore scroll position
    requestAnimationFrame(() => {
      els.storyEditor.scrollTop = story.scrollTop || 0;
    });
  }

  function saveCurrentStoryFromUI() {
    const story = getCurrentStory();
    if (!story) return;

    story.title = els.storyTitle.textContent.trim() || 'Untitled Story';
    story.systemPrompt = els.systemPrompt.value;
    story.notepadTabs = {
      characters: els.notepadCharacters.value,
      worldbuilding: els.notepadWorldbuilding.value,
      plot: els.notepadPlot.value
    };
    // Keep legacy notepad field for backward compatibility
    story.notepad = `Characters:\n${notepadTabs.characters}\n\nWorldbuilding:\n${notepadTabs.worldbuilding}\n\nPlot:\n${notepadTabs.plot}`;
    story.content = getCleanStoryContent();
    story.updatedAt = Date.now();
    saveStoriesToStorage();
    updateAutosaveIndicator('saved');
  }

  // --- Story Content Rendering & Parsing ---
  // Renders SUMMARY^n: blocks with blue accent headers inline
  function renderStoryContent(rawText) {
    if (!rawText) {
      els.storyEditor.innerHTML = '';
      updateEditorPlaceholder();
      return;
    }

    // Split paragraphs by double newlines or single newlines
    const paragraphs = rawText.split(/\n\n+/);
    const html = paragraphs.map(p => {
      const trimmed = p.trim();
      if (!trimmed) return '';
      
      // Check if paragraph is a summary block: SUMMARY^n: ...
      const summaryMatch = trimmed.match(/^(SUMMARY\^\d+):\s*([\s\S]*)$/i);
      if (summaryMatch) {
        const header = summaryMatch[1];
        const body = summaryMatch[2];
        return `<div class="summary-block" contenteditable="true"><div class="summary-header" contenteditable="false">${escapeHtml(header)}</div><div class="summary-body">${escapeHtml(body)}</div></div>`;
      } else {
        return `<p>${escapeHtml(trimmed)}</p>`;
      }
    }).join('<br><br>');

    els.storyEditor.innerHTML = html;
    updateEditorPlaceholder();
  }

  function updateEditorPlaceholder() {
    if (els.storyEditor.textContent.trim() === '') {
      els.storyEditor.classList.add('empty');
    } else {
      els.storyEditor.classList.remove('empty');
    }
  }

  function getCleanStoryContent() {
    // Extract text from editor preserving SUMMARY^n blocks
    const clone = els.storyEditor.cloneNode(true);
    // Replace <br> with newlines
    clone.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
    // If summary blocks exist, format them back cleanly
    clone.querySelectorAll('.summary-block').forEach(block => {
      const headerEl = block.querySelector('.summary-header');
      const bodyEl = block.querySelector('.summary-body');
      const headerText = headerEl ? headerEl.textContent.trim() : 'SUMMARY^1:';
      const bodyText = bodyEl ? bodyEl.textContent.trim() : block.textContent.trim();
      block.replaceWith(`\n\n${headerText} ${bodyText}\n\n`);
    });

    return clone.textContent.trim();
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function updateWordCount() {
    const text = getCleanStoryContent();
    const words = text ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    els.wordCount.textContent = `${words.toLocaleString()} words (${chars.toLocaleString()} chars)`;
    
    // Selection count
    const selection = window.getSelection();
    if (selection.rangeCount > 0 && !selection.isCollapsed) {
      const selText = selection.toString();
      const selWords = selText.trim().split(/\s+/).length;
      const selChars = selText.length;
      els.wordCount.textContent += ` | Sel: ${selWords} words, ${selChars} chars`;
    }
    
    updateFooterStats(text);
  }

  function updateFooterStats(text) {
    if (!els.footerStats) return;
    const words = text ? text.trim().split(/\s+/).length : 0;
    const readingTime = Math.ceil(words / 200);
    const story = getCurrentStory();
    const lastSaved = story?.updatedAt ? new Date(story.updatedAt).toLocaleTimeString() : 'Never';
    const summaries = (text.match(/SUMMARY\^\d+:/g) || []).length;
    
    els.footerStats.innerHTML = `
      <span>📖 ~${readingTime} min read</span>
      <span>💾 Last saved: ${lastSaved}</span>
      <span>🧠 ${summaries} memory blocks</span>
    `;
  }

  // --- Summary Stripping for Copy ---
  function getStoryWithoutSummaries() {
    const text = getCleanStoryContent();
    // Remove paragraphs matching SUMMARY^\d+:.*
    const paragraphs = text.split(/\n\n+/);
    const cleanParagraphs = paragraphs.filter(p => !p.trim().match(/^SUMMARY\^\d+:/i));
    return cleanParagraphs.join('\n\n').trim();
  }

  // --- UI Events & Bindings ---
  function bindEvents() {
    // Focus trap for modals
    const focusableElementsSelector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    let lastFocusedElement = null;

    function trapFocus(modal) {
      const focusableElements = modal.querySelectorAll(focusableElementsSelector);
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      modal.addEventListener('keydown', function handleTab(e) {
        if (e.key !== 'Tab') return;
        
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      });

      firstElement?.focus();
    }

    // Store original showModal
    const originalShowModal = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function() {
      lastFocusedElement = document.activeElement;
      originalShowModal.call(this);
      trapFocus(this);
    };

    const originalClose = HTMLDialogElement.prototype.close;
    HTMLDialogElement.prototype.close = function() {
      originalClose.call(this);
      lastFocusedElement?.focus();
    };

    // Auto-save on story editor input & title edit
    let saveTimeout;
    els.storyEditor.addEventListener('input', () => {
      updateWordCount();
      clearTimeout(saveTimeout);
      updateAutosaveIndicator('saving');
      saveTimeout = setTimeout(saveCurrentStoryFromUI, 500);
    });

    // Save scroll position on scroll
    let scrollSaveTimeout;
    els.storyEditor.addEventListener('scroll', () => {
      clearTimeout(scrollSaveTimeout);
      scrollSaveTimeout = setTimeout(saveScrollPosition, 100);
    });

    // Paste handling - strip formatting
    els.storyEditor.addEventListener('paste', (e) => {
      e.preventDefault();
      const text = e.clipboardData.getData('text/plain');
      document.execCommand('insertText', false, text);
      updateWordCount();
      clearTimeout(saveTimeout);
      updateAutosaveIndicator('saving');
      saveTimeout = setTimeout(saveCurrentStoryFromUI, 500);
    });

    // Prevent editing of summary headers
    els.storyEditor.addEventListener('keydown', (e) => {
      const selection = window.getSelection();
      if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const headerEl = range.startContainer.closest?.('.summary-header') || 
                         range.startContainer.parentElement?.closest?.('.summary-header');
        if (headerEl && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown' && e.key !== 'Tab') {
          e.preventDefault();
        }
      }
    });

    // Update word count on selection change
    document.addEventListener('selectionchange', () => {
      if (document.activeElement === els.storyEditor || els.storyEditor.contains(document.activeElement)) {
        updateWordCount();
      }
    });

    els.storyTitle.addEventListener('blur', () => {
      updateAutosaveIndicator('saving');
      saveCurrentStoryFromUI();
      renderStoriesList();
    });

    els.systemPrompt.addEventListener('input', () => {
      clearTimeout(saveTimeout);
      updateAutosaveIndicator('saving');
      saveTimeout = setTimeout(saveCurrentStoryFromUI, 500);
    });

    // Top Navigation
    $('#btn-stories').addEventListener('click', () => {
      renderStoriesList();
      els.modalStories.showModal();
    });

    $('#btn-notepad').addEventListener('click', () => {
      els.modalNotepad.showModal();
    });

    $('#btn-title-menu').addEventListener('click', (e) => {
      const rect = e.target.getBoundingClientRect();
      els.dropdownTitle.style.top = `${rect.bottom + 4}px`;
      els.dropdownTitle.style.left = `${rect.left}px`;
      els.dropdownTitle.classList.toggle('hidden');
    });

    // Close dropdowns on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#btn-title-menu') && !e.target.closest('#dropdown-title')) {
        els.dropdownTitle.classList.add('hidden');
      }
      if (!e.target.closest('#btn-theme') && !e.target.closest('#dropdown-theme')) {
        els.dropdownTheme.classList.add('hidden');
      }
      if (!e.target.closest('#btn-preset') && !e.target.closest('#dropdown-preset')) {
        els.dropdownPreset.classList.add('hidden');
      }
    });

    // Title dropdown actions
    els.dropdownTitle.addEventListener('click', (e) => {
      const action = e.target.getAttribute('data-action');
      if (!action) return;
      els.dropdownTitle.classList.add('hidden');
      const story = getCurrentStory();

      if (action === 'duplicate') {
        const dup = {
          ...JSON.parse(JSON.stringify(story)),
          id: generateId(),
          title: `${story.title} (Copy)`,
          updatedAt: Date.now()
        };
        stories.unshift(dup);
        currentStoryId = dup.id;
        saveStoriesToStorage();
        loadCurrentStoryToUI();
        showToast('Duplicated story', 'success');
      } else if (action === 'export-json') {
        downloadFile(`${story.title.toLowerCase().replace(/\s+/g, '_')}.json`, JSON.stringify(story, null, 2), 'application/json');
      } else if (action === 'export-txt') {
        downloadFile(`${story.title.toLowerCase().replace(/\s+/g, '_')}.txt`, getStoryWithoutSummaries(), 'text/plain');
      } else if (action === 'reset') {
        if (confirm('Are you sure you want to reset this story content?')) {
          story.content = '';
          story.undoHistory = [];
          story.redoHistory = [];
          saveStoriesToStorage();
          loadCurrentStoryToUI();
          showToast('Story reset', 'warning');
        }
      }
    });

    // Toolbar buttons
    $('#btn-theme').addEventListener('click', (e) => {
      const rect = e.target.getBoundingClientRect();
      els.dropdownTheme.style.top = `${rect.bottom + 4}px`;
      els.dropdownTheme.style.left = `${rect.left}px`;
      els.dropdownTheme.classList.toggle('hidden');
    });

    $('#btn-focus-mode').addEventListener('click', toggleFocusMode);

    function toggleFocusMode() {
      document.body.classList.toggle('focus-mode');
      const btn = $('#btn-focus-mode');
      const isFocus = document.body.classList.contains('focus-mode');
      btn.setAttribute('aria-pressed', isFocus);
      btn.textContent = isFocus ? '🔍' : '🔍';
      showToast(isFocus ? 'Focus mode enabled' : 'Focus mode disabled', 'success');
    }

    els.dropdownTheme.addEventListener('click', (e) => {
      const theme = e.target.getAttribute('data-theme');
      if (!theme) return;
      els.dropdownTheme.classList.add('hidden');
      settings.theme = theme;
      saveSettingsToStorage();
      applyTheme(theme);
    });

    $('#btn-tools').addEventListener('click', () => {
      populateSettingsForm();
      updateStatsPanel();
      els.modalTools.showModal();
    });

    // Preset Prompts
    $('#btn-preset').addEventListener('click', (e) => {
      const rect = e.target.getBoundingClientRect();
      els.dropdownPreset.style.top = `${rect.bottom + 4}px`;
      els.dropdownPreset.style.left = `${rect.left}px`;
      els.dropdownPreset.classList.toggle('hidden');
    });

    els.dropdownPreset.addEventListener('click', (e) => {
      const presetKey = e.target.getAttribute('data-preset');
      if (!presetKey) return;
      els.dropdownPreset.classList.add('hidden');
      
      if (presetKey === 'custom') {
        els.systemPrompt.focus();
        return;
      }

      const preset = PRESET_PROMPTS[presetKey];
      if (preset) {
        els.storyTitle.textContent = preset.title;
        els.systemPrompt.value = preset.system;
        const story = getCurrentStory();
        story.content = preset.prompt;
        saveCurrentStoryFromUI();
        loadCurrentStoryToUI();
        showToast(`Loaded ${preset.title} preset`, 'success');
      }
    });

    // Action Bar Buttons
    $('#btn-continue').addEventListener('click', handleContinueStory);
    $('#btn-regenerate').addEventListener('click', handleRegenerateStory);
    $('#btn-undo').addEventListener('click', handleUndoStory);
    $('#btn-redo').addEventListener('click', handleRedoStory);
    $('#btn-dislike').addEventListener('click', handleDislikeStory);
    $('#btn-like').addEventListener('click', () => {
      showToast('Marked last generation as good!', 'success');
    });
    $('#btn-insert-summary').addEventListener('click', insertSummaryBlock);
    $('#btn-copy-story').addEventListener('click', () => {
      const cleanText = getStoryWithoutSummaries();
      navigator.clipboard.writeText(cleanText);
      showToast('Copied clean story (no summaries) to clipboard!', 'success');
    });

    // Clear story content with confirmation
    $('#btn-clear-story').addEventListener('click', () => {
      if (confirm('Clear all story content? This cannot be undone.')) {
        const story = getCurrentStory();
        story.content = '';
        story.undoHistory = [];
        story.redoHistory = [];
        saveStoriesToStorage();
        loadCurrentStoryToUI();
        showToast('Story content cleared', 'warning');
      }
    });

    // Steering input
    $('#btn-clear-steer').addEventListener('click', () => {
      els.steerInput.value = '';
      updateSteerCharCount();
    });
    $('#btn-suggest').addEventListener('click', handleSuggestBeats);
    
    // Steering input character count
    els.steerInput.addEventListener('input', updateSteerCharCount);
    
    function updateSteerCharCount() {
      const countEl = $('#steer-char-count');
      if (countEl) {
        const len = els.steerInput.value.length;
        countEl.textContent = `${len} / 2000 chars`;
        countEl.style.color = len > 1800 ? 'var(--warning)' : len > 1950 ? 'var(--danger)' : 'var(--text-muted)';
      }
    }

    // Images
    $('#btn-images').addEventListener('click', () => {
      const text = getCleanStoryContent();
      const lastParagraphs = text.split(/\n\n+/).slice(-2).join(' ');
      els.imagePrompt.value = `Cinematic story illustration: ${lastParagraphs.substring(0, 300)}`;
      els.modalImages.showModal();
    });

    $('#btn-auto-prompt').addEventListener('click', () => {
      const text = getCleanStoryContent();
      const lastParagraphs = text.split(/\n\n+/).slice(-2).join(' ');
      els.imagePrompt.value = `Cinematic highly detailed concept art, dramatic lighting, fantasy oil painting style: ${lastParagraphs.substring(0, 300)}`;
      showToast('Generated image prompt from latest scene', 'success');
    });

    $('#btn-generate-image').addEventListener('click', handleGenerateImage);
    $('#btn-copy-image-prompt').addEventListener('click', () => {
      navigator.clipboard.writeText(els.imagePrompt.value);
      showToast('Copied image prompt to clipboard', 'success');
    });

    // Persistence Bar
    $('#btn-save').addEventListener('click', () => {
      saveCurrentStoryFromUI();
      showToast('Story saved successfully!', 'success');
    });

    $('#btn-load').addEventListener('click', () => {
      $('#file-load').click();
    });

    $('#file-load').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);
          if (data.id && data.content !== undefined) {
            data.id = generateId(); // ensure unique
            stories.unshift(data);
            currentStoryId = data.id;
            saveStoriesToStorage();
            loadCurrentStoryToUI();
            showToast('Loaded story successfully', 'success');
          } else {
            throw new Error('Invalid format');
          }
        } catch {
          // Fallback to text file load
          const text = event.target.result;
          createNewStory(file.name.replace(/\.[^/.]+$/, ''), '', text);
        }
      };
      reader.readAsText(file);
    });

    $('#btn-share').addEventListener('click', () => {
      els.modalShare.showModal();
    });

    $('#btn-copy-link').addEventListener('click', () => {
      const story = getCurrentStory();
      const json = JSON.stringify(story);
      const encoded = btoa(unescape(encodeURIComponent(json)));
      const url = `${window.location.origin}${window.location.pathname}#story=${encoded}`;
      navigator.clipboard.writeText(url);
      showToast('Share link copied to clipboard!', 'success');
    });

    $('#btn-download-json').addEventListener('click', () => {
      const story = getCurrentStory();
      downloadFile(`${story.title.toLowerCase().replace(/\s+/g, '_')}.json`, JSON.stringify(story, null, 2), 'application/json');
    });

    $('#btn-download-md').addEventListener('click', () => {
      const story = getCurrentStory();
      const md = exportToMarkdown(story);
      downloadFile(`${story.title.toLowerCase().replace(/\s+/g, '_')}.md`, md, 'text/markdown');
    });

    $('#btn-download-html').addEventListener('click', () => {
      const story = getCurrentStory();
      const html = exportToHTML(story);
      downloadFile(`${story.title.toLowerCase().replace(/\s+/g, '_')}.html`, html, 'text/html');
    });

    $('#btn-download-txt').addEventListener('click', () => {
      const story = getCurrentStory();
      const txt = getStoryWithoutSummaries();
      downloadFile(`${story.title.toLowerCase().replace(/\s+/g, '_')}.txt`, txt, 'text/plain');
    });

    // Footer copy no summaries
    $('#btn-copy-no-summaries').addEventListener('click', () => {
      const cleanText = getStoryWithoutSummaries();
      navigator.clipboard.writeText(cleanText);
      showToast('Copied clean story (no summaries) to clipboard!', 'success');
    });

    // Copy as HTML (rich text)
    $('#btn-copy-html').addEventListener('click', () => {
      const html = els.storyEditor.innerHTML;
      const blob = new Blob([html], { type: 'text/html' });
      const item = new ClipboardItem({ 'text/html': blob });
      navigator.clipboard.write([item]).then(() => {
        showToast('Copied story as rich text (HTML)!', 'success');
      }).catch(() => {
        // Fallback to plain text
        navigator.clipboard.writeText(getStoryWithoutSummaries());
        showToast('Copied as plain text (HTML not supported)', 'warning');
      });
    });

    // Modals close bindings
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.closest('dialog').close();
      });
    });

    // Clear find highlights when closing tools modal
    els.modalTools.addEventListener('close', () => {
      clearFindHighlights();
    });

    // New story modal
    $('#btn-new-story').addEventListener('click', () => {
      els.newStoryTitle.value = '';
      els.modalNewStory.showModal();
    });

    $('#btn-create-story').addEventListener('click', () => {
      const title = els.newStoryTitle.value.trim() || 'Untitled Story';
      els.modalNewStory.close();
      els.modalStories.close();
      createNewStory(title);
    });

    // Tools Tabs
    document.querySelectorAll('.tools-tabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.tools-tabs .tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
        e.target.classList.add('active');
        const tab = e.target.getAttribute('data-tool-tab');
        $(`#panel-${tab}`).classList.add('active');
      });
    });

    // Notepad Tabs
    document.querySelectorAll('.notepad-tabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.notepad-tabs .tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.notepad-panel').forEach(p => p.classList.remove('active'));
        e.target.classList.add('active');
        const tab = e.target.getAttribute('data-tab');
        $(`#notepad-${tab}`).classList.add('active');
      });
    });

    // Notepad auto-save per tab
    [els.notepadCharacters, els.notepadWorldbuilding, els.notepadPlot].forEach(textarea => {
      textarea.addEventListener('input', () => {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(saveCurrentStoryFromUI, 500);
      });
    });

    // Tags Modal
    $('#btn-tags').addEventListener('click', () => {
      renderTagsModal();
      els.modalTags.showModal();
    });

    // System Prompt Templates
    $('#btn-save-template').addEventListener('click', saveSystemTemplate);
    $('#btn-load-template').addEventListener('click', loadSystemTemplate);

    $('#btn-add-tag').addEventListener('click', () => {
      const val = els.tagInput.value.trim();
      if (!val) return;
      const story = getCurrentStory();
      if (!story.tags) story.tags = [];
      if (!story.tags.includes(val)) {
        story.tags.push(val);
        saveStoriesToStorage();
        renderTags(story.tags);
        renderTagsModal();
      }
      els.tagInput.value = '';
    });

    // API settings change listeners
    ['apiUrl', 'apiKey', 'modelName', 'maxTokens', 'summaryInterval', 'wordCountGoal', 'demoMode'].forEach(id => {
      const el = els[id];
      if (!el) return;
      const eventName = el.type === 'checkbox' ? 'change' : 'input';
      el.addEventListener(eventName, () => {
        if (id === 'apiUrl') settings.apiUrl = el.value.trim();
        if (id === 'apiKey') settings.apiKey = el.value.trim();
        if (id === 'modelName') settings.model = el.value.trim();
        if (id === 'maxTokens') settings.maxTokens = parseInt(el.value) || 2048;
        if (id === 'summaryInterval') settings.summaryInterval = parseInt(el.value) || 3;
        if (id === 'wordCountGoal') settings.wordCountGoal = parseInt(el.value) || 50000;
        if (id === 'demoMode') settings.demoMode = el.checked;
        saveSettingsToStorage();
      });
    });

    els.temperature.addEventListener('input', () => {
      settings.temperature = parseFloat(els.temperature.value);
      els.tempValue.textContent = settings.temperature;
      saveSettingsToStorage();
    });

    $('#btn-test-api').addEventListener('click', async () => {
      showToast('Testing connection...', 'warning');
      try {
        if (settings.demoMode) {
          showToast('Demo Mode active — connection successful!', 'success');
          return;
        }
        const res = await fetch(`${settings.apiUrl.replace(/\/$/, '')}/models`, {
          headers: { 'Authorization': `Bearer ${settings.apiKey}` }
        });
        if (res.ok) {
          showToast('API Connection successful!', 'success');
        } else {
          throw new Error(`HTTP ${res.status}`);
        }
      } catch (err) {
        showToast(`Connection failed: ${err.message}`, 'error');
      }
    });

    // Find & Replace
    $('#btn-find-next').addEventListener('click', findNextText);
    $('#btn-find-prev').addEventListener('click', findPrevText);
    $('#btn-replace').addEventListener('click', replaceText);
    $('#btn-replace-all').addEventListener('click', replaceAllText);
    
    // Clear highlights when find input changes
    els.findInput.addEventListener('input', clearFindHighlights);

    // Music Player bindings
    $('#btn-prev-track').addEventListener('click', () => changeTrack(-1));
    $('#btn-next-track').addEventListener('click', () => changeTrack(1));
    $('#btn-loop').addEventListener('click', () => {
      isLooping = !isLooping;
      $('#btn-loop').setAttribute('aria-pressed', isLooping);
      if (audioElement) audioElement.loop = isLooping;
      showToast(isLooping ? 'Looping enabled' : 'Looping disabled', 'success');
    });

    els.btnPlayPause.addEventListener('click', () => {
      toggleMusicPlayPause();
    });

    els.musicVolume.addEventListener('input', (e) => {
      const volume = parseInt(e.target.value) / 100;
      setMusicVolume(volume);
    });

    $('#btn-add-track').addEventListener('click', () => {
      els.trackName.value = '';
      els.trackUrl.value = '';
      els.modalAddTrack.showModal();
    });

    $('#btn-save-track').addEventListener('click', () => {
      const name = els.trackName.value.trim();
      const url = els.trackUrl.value.trim();
      if (!name || !url) {
        showToast('Please enter track name and URL', 'error');
        return;
      }
      customTracks.push({ name, type: 'url', url });
      saveCustomTracks();
      allTracks = [...BUILTIN_TRACKS, ...customTracks];
      populateTrackSelect();
      els.modalAddTrack.close();
      showToast('Custom track added', 'success');
    });

    els.trackSelect.addEventListener('change', (e) => {
      const idx = parseInt(e.target.value);
      if (!isNaN(idx)) {
        playTrack(idx);
      } else {
        stopMusic();
      }
    });

    // Manual summary trigger
    els.btnManualSummary.addEventListener('click', async () => {
      const story = getCurrentStory();
      if (!story) return;
      await triggerRollingSummary(story);
      saveStoriesToStorage();
      loadCurrentStoryToUI();
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      const isEditing = document.activeElement.tagName === 'TEXTAREA' || 
                        document.activeElement.getAttribute('contenteditable') === 'true' ||
                        document.activeElement.tagName === 'INPUT';

      // Ctrl+Enter or Cmd+Enter -> Continue story
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!isGenerating) handleContinueStory();
      }
      // Ctrl+S -> Save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveCurrentStoryFromUI();
        showToast('Story saved!', 'success');
      }
      // Ctrl+Z -> Undo (without Shift)
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey && !isEditing) {
        e.preventDefault();
        handleUndoStory();
      }
      // Ctrl+Shift+Z -> Dislike/Regenerate with critique
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'Z' && !isEditing) {
        e.preventDefault();
        await handleDislikeStory();
      }
      // Ctrl+R -> Regenerate
      if ((e.ctrlKey || e.metaKey) && e.key === 'r' && !isEditing) {
        e.preventDefault();
        if (!isGenerating) handleRegenerateStory();
      }
      // Ctrl+Shift+L -> Like
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'L' && !isEditing) {
        e.preventDefault();
        showToast('Marked last generation as good!', 'success');
      }
      // Ctrl+Shift+S -> Stories modal
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'S' && !isEditing) {
        e.preventDefault();
        renderStoriesList();
        els.modalStories.showModal();
      }
      // Ctrl+Shift+N -> Notepad modal
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'N' && !isEditing) {
        e.preventDefault();
        els.modalNotepad.showModal();
      }
      // Ctrl+Shift+I -> Suggest beats
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'I' && !isEditing) {
        e.preventDefault();
        await handleSuggestBeats();
      }
      // Ctrl+Shift+M -> Manual summary
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'M' && !isEditing) {
        e.preventDefault();
        const story = getCurrentStory();
        if (story) {
          await triggerRollingSummary(story);
          saveStoriesToStorage();
          loadCurrentStoryToUI();
        }
      }
      // Ctrl+Y -> Redo
      if ((e.ctrlKey || e.metaKey) && e.key === 'y' && !isEditing) {
        e.preventDefault();
        handleRedoStory();
      }
      // Ctrl+F -> Find (open tools modal to find tab)
      if ((e.ctrlKey || e.metaKey) && e.key === 'f' && !isEditing) {
        e.preventDefault();
        els.modalTools.showModal();
        // Switch to find tab
        document.querySelectorAll('.tools-tabs .tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
        document.querySelector('[data-tool-tab="find"]').classList.add('active');
        $('#panel-find').classList.add('active');
        els.findInput.focus();
      }
      // T -> Theme toggle
      if (e.key === 't' && !isEditing) {
        e.preventDefault();
        const themes = ['pitch-black', 'classic-dark', 'sepia-night', 'high-contrast'];
        const nextTheme = themes[(themes.indexOf(settings.theme) + 1) % themes.length];
        settings.theme = nextTheme;
        saveSettingsToStorage();
        applyTheme(nextTheme);
        showToast(`Theme: ${nextTheme}`, 'success');
      }
      // F -> Focus mode toggle
      if (e.key === 'f' && !isEditing) {
        e.preventDefault();
        toggleFocusMode();
      }
      // Space -> Play/Pause music (when not editing)
      if (e.key === ' ' && !isEditing && document.activeElement.tagName !== 'BUTTON') {
        e.preventDefault();
        toggleMusicPlayPause();
      }
    });

    // Check hash for share link on load
    if (window.location.hash.startsWith('#story=')) {
      try {
        const encoded = window.location.hash.replace('#story=', '');
        const json = decodeURIComponent(escape(atob(encoded)));
        const sharedStory = JSON.parse(json);
        if (sharedStory.id && sharedStory.content !== undefined) {
          sharedStory.id = generateId();
          stories.unshift(sharedStory);
          currentStoryId = sharedStory.id;
          saveStoriesToStorage();
          window.location.hash = '';
          showToast('Imported shared story successfully!', 'success');
        }
      } catch (err) {
        console.error('Failed to parse shared story', err);
      }
    }
  }

  // --- Theme Application ---
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
  }

  // --- Settings Form ---
  function populateSettingsForm() {
    els.apiUrl.value = settings.apiUrl;
    els.apiKey.value = settings.apiKey;
    els.modelName.value = settings.model;
    els.temperature.value = settings.temperature;
    els.tempValue.textContent = settings.temperature;
    els.maxTokens.value = settings.maxTokens;
    els.summaryInterval.value = settings.summaryInterval;
    els.wordCountGoal.value = settings.wordCountGoal;
    els.demoMode.checked = settings.demoMode;
  }

  function updateStatsPanel() {
    const text = getCleanStoryContent();
    const words = text ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const paragraphs = text ? text.split(/\n\n+/).length : 0;
    const summaries = (text.match(/SUMMARY\^\d+:/g) || []).length;
    const readingTime = Math.ceil(words / 200); // 200 words per minute
    const uniqueWords = new Set(text.toLowerCase().match(/\b\w+\b/g) || []).size;
    const sentences = (text.match(/[.!?]+/g) || []).length;
    const avgWordsPerSentence = sentences > 0 ? (words / sentences).toFixed(1) : 0;
    
    // Word count goal from settings
    const goal = settings.wordCountGoal || 50000;
    const progress = Math.min(100, Math.round((words / goal) * 100));

    els.statsGrid.innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Word Count</div>
        <div class="stat-value">${words.toLocaleString()}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Character Count</div>
        <div class="stat-value">${chars.toLocaleString()}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Paragraphs</div>
        <div class="stat-value">${paragraphs}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Memory Summaries</div>
        <div class="stat-value">${summaries}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Est. Reading Time</div>
        <div class="stat-value">${readingTime} min</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Unique Words</div>
        <div class="stat-value">${uniqueWords.toLocaleString()}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Sentences</div>
        <div class="stat-value">${sentences.toLocaleString()}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Avg Words/Sentence</div>
        <div class="stat-value">${avgWordsPerSentence}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Goal Progress</div>
        <div class="stat-value">${progress}%</div>
      </div>
      <div class="stat-card" style="grid-column: span 2;">
        <div class="stat-label">Word Count Goal: ${goal.toLocaleString()} words</div>
        <div style="height: 8px; background: var(--bg-tertiary); border-radius: 4px; overflow: hidden; margin-top: 0.5rem;">
          <div style="width: ${progress}%; height: 100%; background: var(--accent-primary); border-radius: 4px; transition: width 0.3s;"></div>
        </div>
        <input type="number" id="word-count-goal" class="input" value="${goal}" min="1000" max="1000000" step="1000" style="margin-top: 0.5rem; width: 120px;" placeholder="Goal">
      </div>
    `;
    
    // Add goal change listener
    $('#word-count-goal')?.addEventListener('change', (e) => {
      settings.wordCountGoal = parseInt(e.target.value) || 50000;
      saveSettingsToStorage();
      updateStatsPanel();
    });
  }

  // --- Tags Management ---
  function renderTags(tags) {
    els.tagsDisplay.innerHTML = tags.map(tag => `
      <span class="tag">${escapeHtml(tag)} <button data-tag="${escapeHtml(tag)}">×</button></span>
    `).join('');

    els.tagsDisplay.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        const tagToRemove = btn.getAttribute('data-tag');
        const story = getCurrentStory();
        story.tags = story.tags.filter(t => t !== tagToRemove);
        saveStoriesToStorage();
        renderTags(story.tags);
      });
    });
  }

  function renderTagsModal() {
    const story = getCurrentStory();
    renderTags(story.tags || []);
  }

  function loadTemplates() {
    try {
      const saved = localStorage.getItem(TEMPLATE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  function saveTemplates(templates) {
    localStorage.setItem(TEMPLATE_STORAGE_KEY, JSON.stringify(templates));
  }

  function saveSystemTemplate() {
    const name = prompt('Enter template name:');
    if (!name) return;
    
    const templates = loadTemplates();
    const template = {
      name,
      systemPrompt: els.systemPrompt.value,
      createdAt: Date.now()
    };
    
    // Check if template with same name exists
    const existingIndex = templates.findIndex(t => t.name === name);
    if (existingIndex >= 0) {
      if (!confirm(`Template "${name}" exists. Overwrite?`)) return;
      templates[existingIndex] = template;
    } else {
      templates.unshift(template);
    }
    
    saveTemplates(templates);
    showToast(`Template "${name}" saved`, 'success');
  }

  function loadSystemTemplate() {
    const templates = loadTemplates();
    if (templates.length === 0) {
      showToast('No templates saved', 'warning');
      return;
    }
    
    const names = templates.map((t, i) => `${i + 1}. ${t.name}`).join('\n');
    const choice = prompt(`Select template:\n${names}\n\nEnter number:`);
    const index = parseInt(choice) - 1;
    
    if (index >= 0 && index < templates.length) {
      els.systemPrompt.value = templates[index].systemPrompt;
      saveCurrentStoryFromUI();
      showToast(`Loaded template "${templates[index].name}"`, 'success');
    }
  }

  // --- Stories Modal List ---
  function renderStoriesList() {
    els.storiesList.innerHTML = stories.map(s => `
      <li class="story-item ${s.id === currentStoryId ? 'active' : ''}" data-id="${s.id}">
        <div class="story-item-info">
          <span class="story-item-title">${escapeHtml(s.title)}</span>
          <span class="story-item-meta">${new Date(s.updatedAt).toLocaleDateString()} · ${s.content ? s.content.split(/\s+/).length : 0} words</span>
        </div>
        <div class="story-item-actions">
          <button class="btn-rename" data-id="${s.id}" title="Rename">✏️</button>
          <button class="btn-delete danger" data-id="${s.id}" title="Delete">🗑️</button>
        </div>
      </li>
    `).join('');

    els.storiesList.querySelectorAll('.story-item').forEach(item => {
      const id = item.getAttribute('data-id');
      item.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON' || e.target.closest('button')) return;
        currentStoryId = id;
        loadCurrentStoryToUI();
        els.modalStories.close();
      });
    });

    els.storiesList.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        if (stories.length <= 1) {
          showToast('Cannot delete the only story', 'error');
          return;
        }
        if (confirm('Delete this story?')) {
          stories = stories.filter(s => s.id !== id);
          currentStoryId = stories[0].id;
          saveStoriesToStorage();
          renderStoriesList();
          loadCurrentStoryToUI();
          showToast('Story deleted', 'warning');
        }
      });
    });

    els.storiesList.querySelectorAll('.btn-rename').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        const story = stories.find(s => s.id === id);
        const newTitle = prompt('Rename story:', story.title);
        if (newTitle) {
          story.title = newTitle.trim();
          story.updatedAt = Date.now();
          saveStoriesToStorage();
          renderStoriesList();
          if (id === currentStoryId) els.storyTitle.textContent = story.title;
        }
      });
    });
  }

  // --- Find & Replace ---
  function findNextText() {
    const query = els.findInput.value;
    if (!query) return;
    if (findMatches.length === 0) {
      buildFindMatches(query);
      if (findMatches.length === 0) {
        showToast('Not found', 'warning');
        return;
      }
    }
    currentFindIndex = (currentFindIndex + 1) % findMatches.length;
    highlightCurrentMatch();
    showToast(`Found ${currentFindIndex + 1} of ${findMatches.length}`, 'success');
  }

  function findPrevText() {
    const query = els.findInput.value;
    if (!query) return;
    if (findMatches.length === 0) {
      buildFindMatches(query);
      if (findMatches.length === 0) {
        showToast('Not found', 'warning');
        return;
      }
    }
    currentFindIndex = (currentFindIndex - 1 + findMatches.length) % findMatches.length;
    highlightCurrentMatch();
    showToast(`Found ${currentFindIndex + 1} of ${findMatches.length}`, 'success');
  }

  function buildFindMatches(query) {
    clearFindHighlights();
    findMatches = [];
    
    const walker = document.createTreeWalker(
      els.storyEditor,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );
    
    let node;
    while (node = walker.nextNode()) {
      const text = node.textContent;
      const lowerText = text.toLowerCase();
      const lowerQuery = query.toLowerCase();
      let pos = lowerText.indexOf(lowerQuery);
      while (pos !== -1) {
        findMatches.push({ node, start: pos, end: pos + query.length });
        pos = lowerText.indexOf(lowerQuery, pos + 1);
      }
    }
  }

  function clearFindHighlights() {
    els.storyEditor.querySelectorAll('.find-highlight').forEach(el => {
      const parent = el.parentNode;
      while (el.firstChild) parent.insertBefore(el.firstChild, el);
      parent.removeChild(el);
      parent.normalize();
    });
    findMatches = [];
    currentFindIndex = -1;
  }

  function highlightCurrentMatch() {
    clearFindHighlights();
    if (currentFindIndex < 0 || currentFindIndex >= findMatches.length) return;
    
    const match = findMatches[currentFindIndex];
    const range = document.createRange();
    range.setStart(match.node, match.start);
    range.setEnd(match.node, match.end);
    
    const mark = document.createElement('mark');
    mark.className = 'find-highlight current';
    range.surroundContents(mark);
    
    // Scroll into view
    mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function replaceText() {
    const query = els.findInput.value;
    const replacement = els.replaceInput.value;
    if (!query) return;
    
    if (findMatches.length === 0) {
      findNextText();
      return;
    }
    
    if (currentFindIndex >= 0 && currentFindIndex < findMatches.length) {
      const match = findMatches[currentFindIndex];
      const text = match.node.textContent;
      const newText = text.substring(0, match.start) + replacement + text.substring(match.end);
      match.node.textContent = newText;
      
      // Update the match end position
      match.end = match.start + replacement.length;
      
      // Save and refresh
      const story = getCurrentStory();
      story.content = getCleanStoryContent();
      saveCurrentStoryFromUI();
      loadCurrentStoryToUI();
      showToast('Replaced', 'success');
    }
  }

  function replaceAllText() {
    const query = els.findInput.value;
    const replacement = els.replaceInput.value;
    if (!query) return;
    
    let content = getCleanStoryContent();
    const regex = new RegExp(escapeRegExp(query), 'gi');
    if (regex.test(content)) {
      content = content.replace(regex, replacement);
      const story = getCurrentStory();
      story.content = content;
      saveCurrentStoryFromUI();
      loadCurrentStoryToUI();
      clearFindHighlights();
      showToast('Replaced all occurrences', 'success');
    } else {
      showToast('Text not found', 'warning');
    }
  }

  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // --- Ambient Music Player (Web Audio API Synth Drones & Audio URLs) ---
  function populateTrackSelect() {
    els.trackSelect.innerHTML = '<option value="">(None — Muted)</option>' +
      allTracks.map((t, i) => `<option value="${i}">${escapeHtml(t.name)}</option>`).join('');
  }

  function playTrack(index) {
    stopMusic();
    currentTrackIndex = index;
    els.trackSelect.value = index;
    const track = allTracks[index];
    if (!track) return;

    isMusicPlaying = true;
    updatePlayPauseButton();
    if (track.type === 'synth') {
      startSynthDrone(track.preset);
    } else if (track.type === 'url') {
      startAudioUrl(track.url);
    }
    showToast(`Now playing: ${track.name}`, 'success');
  }

  function stopMusic() {
    isMusicPlaying = false;
    updatePlayPauseButton();
    if (audioCtx) {
      try { audioCtx.close(); } catch {}
      audioCtx = null;
    }
    if (audioElement) {
      audioElement.pause();
      audioElement.src = '';
      audioElement = null;
    }
    synthIntervals.forEach(clearInterval);
    synthIntervals = [];
  }

  function toggleMusicPlayPause() {
    if (!allTracks[currentTrackIndex]) return;
    
    if (isMusicPlaying) {
      pauseMusic();
    } else {
      resumeMusic();
    }
  }

  function pauseMusic() {
    isMusicPlaying = false;
    updatePlayPauseButton();
    const track = allTracks[currentTrackIndex];
    if (track && track.type === 'synth' && audioCtx) {
      audioCtx.suspend();
    } else if (track && track.type === 'url' && audioElement) {
      audioElement.pause();
    }
  }

  function resumeMusic() {
    const track = allTracks[currentTrackIndex];
    if (!track) return;
    
    isMusicPlaying = true;
    updatePlayPauseButton();
    if (track.type === 'synth' && audioCtx) {
      audioCtx.resume();
    } else if (track.type === 'url' && audioElement) {
      audioElement.play().catch(err => {
        showToast('Failed to resume audio', 'error');
        console.error(err);
      });
    }
  }

  function updatePlayPauseButton() {
    if (els.btnPlayPause) {
      els.btnPlayPause.textContent = isMusicPlaying ? '⏸️' : '▶️';
      els.btnPlayPause.setAttribute('aria-pressed', isMusicPlaying);
      els.btnPlayPause.title = isMusicPlaying ? 'Pause (Space)' : 'Play (Space)';
    }
  }

  function setMusicVolume(volume) {
    if (synthGainNode) {
      synthGainNode.gain.setValueAtTime(volume * 0.5, audioCtx?.currentTime || 0);
    }
    if (audioElement) {
      audioElement.volume = volume;
    }
  }

  function changeTrack(direction) {
    if (allTracks.length === 0) return;
    let next = currentTrackIndex + direction;
    if (next < 0) next = allTracks.length - 1;
    if (next >= allTracks.length) next = 0;
    playTrack(next);
  }

  function startSynthDrone(preset) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      synthGainNode = audioCtx.createGain();
      const volume = parseInt(els.musicVolume.value) / 100;
      synthGainNode.gain.setValueAtTime(volume * 0.5, audioCtx.currentTime);
      synthGainNode.connect(audioCtx.destination);

      if (preset === 'rain-vinyl') {
        // Low warm pad chord + white noise rain
        playOscillator(65.41, 'sine'); // C2
        playOscillator(98.00, 'sine'); // G2
        playOscillator(130.81, 'triangle'); // C3
        playWhiteNoise(0.03);
      } else if (preset === 'midnight-piano') {
        playOscillator(110.00, 'sine'); // A2
        playOscillator(164.81, 'sine'); // E3
        playOscillator(220.00, 'triangle'); // A3
      } else if (preset === 'deep-space') {
        playOscillator(41.20, 'sine'); // E1
        playOscillator(61.74, 'sine'); // B1
      } else if (preset === 'cyberpunk-rain') {
        playOscillator(73.42, 'sawtooth', 0.05); // D2
        playWhiteNoise(0.04);
      }
    } catch (err) {
      console.error('Web Audio error', err);
    }
  }

  function playOscillator(freq, type = 'sine', gainVal = 0.1) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(synthGainNode);
    osc.start();
  }

  function playWhiteNoise(volume = 0.02) {
    if (!audioCtx) return;
    const bufferSize = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const whiteNoise = audioCtx.createBufferSource();
    whiteNoise.buffer = buffer;
    whiteNoise.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, audioCtx.currentTime);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(synthGainNode);
    whiteNoise.start();
  }

  function startAudioUrl(url) {
    audioElement = new Audio(url);
    audioElement.loop = isLooping;
    audioElement.volume = parseInt(els.musicVolume.value) / 100;
    audioElement.play().catch(err => {
      showToast('Failed to play audio URL', 'error');
      console.error(err);
    });
    audioElement.onended = () => {
      if (isLooping) {
        audioElement.play().catch(() => {});
      } else {
        isMusicPlaying = false;
        updatePlayPauseButton();
      }
    };
  }

  // --- AI Pipeline & Generation ---
  async function handleContinueStory() {
    if (isGenerating) return;
    saveCurrentStoryFromUI();
    const story = getCurrentStory();

    const systemPrompt = els.systemPrompt.value;
    // Combine notepad tabs for AI context
    const notepad = [
      notepadTabs.characters ? `Characters:\n${notepadTabs.characters}` : '',
      notepadTabs.worldbuilding ? `Worldbuilding:\n${notepadTabs.worldbuilding}` : '',
      notepadTabs.plot ? `Plot:\n${notepadTabs.plot}` : ''
    ].filter(Boolean).join('\n\n');
    const steer = els.steerInput.value.trim();
    const paragraphCount = parseInt(els.paragraphCount.value) || 2;
    const currentContent = getCleanStoryContent();

    // Save state for undo
    story.undoHistory.push(story.content);
    story.redoHistory = [];

    setIsGeneratingState(true);

    try {
      let generatedText = '';
      if (settings.demoMode) {
        generatedText = await mockGenerateWriterResponse(currentContent, steer, paragraphCount, systemPrompt);
      } else {
        generatedText = await callLLMAPI(systemPrompt, notepad, currentContent, steer, paragraphCount);
      }

      // Append generated text
      const separator = currentContent.endsWith('\n') ? '\n' : '\n\n';
      story.content = currentContent + separator + generatedText;
      story.generationsCount = (story.generationsCount || 0) + 1;
      generationsSinceSummary++;

      // Check rolling summary interval
      if (generationsSinceSummary >= settings.summaryInterval) {
        generationsSinceSummary = 0;
        await triggerRollingSummary(story);
      }

      saveStoriesToStorage();
      loadCurrentStoryToUI();
      els.steerInput.value = '';
      showToast('Generated continuation', 'success');
    } catch (err) {
      if (err.name !== 'AbortError') {
        showToast(`Generation error: ${err.message}`, 'error');
        console.error(err);
        // Pop undo on error
        story.undoHistory.pop();
      }
    } finally {
      setIsGeneratingState(false);
    }
  }

  async function handleRegenerateStory() {
    const story = getCurrentStory();
    if (story.undoHistory.length === 0) {
      showToast('Nothing to regenerate', 'warning');
      return;
    }
    // Revert to last undo state, then continue
    story.content = story.undoHistory.pop();
    saveStoriesToStorage();
    loadCurrentStoryToUI();
    await handleContinueStory();
  }

  function handleUndoStory() {
    const story = getCurrentStory();
    if (story.undoHistory.length === 0) {
      showToast('Nothing to undo', 'warning');
      return;
    }
    story.redoHistory.push(story.content);
    story.content = story.undoHistory.pop();
    saveStoriesToStorage();
    loadCurrentStoryToUI();
    updateUndoRedoButtons();
    showToast('Undo last chunk', 'success');
  }

  function handleRedoStory() {
    const story = getCurrentStory();
    if (story.redoHistory.length === 0) {
      showToast('Nothing to redo', 'warning');
      return;
    }
    story.undoHistory.push(story.content);
    story.content = story.redoHistory.pop();
    saveStoriesToStorage();
    loadCurrentStoryToUI();
    updateUndoRedoButtons();
    showToast('Redo', 'success');
  }

  function updateUndoRedoButtons() {
    const story = getCurrentStory();
    const undoBtn = $('#btn-undo');
    const redoBtn = $('#btn-redo');
    if (undoBtn) undoBtn.disabled = story.undoHistory.length === 0;
    if (redoBtn) redoBtn.disabled = story.redoHistory.length === 0;
  }

  function insertSummaryBlock() {
    const story = getCurrentStory();
    const existingCount = (story.content.match(/SUMMARY\^\d+:/g) || []).length + 1;
    const summaryBlock = `SUMMARY^${existingCount}: [Edit this summary to extend AI memory]`;
    
    const separator = story.content.endsWith('\n') ? '\n' : '\n\n';
    story.content = story.content + separator + summaryBlock;
    saveStoriesToStorage();
    loadCurrentStoryToUI();
    showToast(`Inserted SUMMARY^${existingCount}`, 'success');
  }

  async function handleDislikeStory() {
    handleUndoStory();
    els.steerInput.value = (els.steerInput.value ? els.steerInput.value + ' ' : '') + '(Rewrite with more vivid sensory imagery and tighter pacing.)';
    await handleContinueStory();
  }

  async function handleSuggestBeats() {
    const story = getCurrentStory();
    const currentContent = getCleanStoryContent();
    const systemPrompt = 'You are a master creative writing coach. Suggest 2-3 compelling, concise next beats or plot directions for the story in 1-2 sentences.';
    
    setIsGeneratingState(true);
    try {
      let suggestions = '';
      if (settings.demoMode) {
        suggestions = '1. A sudden noise echoes from the upper floor.\n2. A mysterious stranger approaches with an urgent warning.\n3. A hidden door is revealed beneath the floorboards.';
      } else {
        const notepad = [
          notepadTabs.characters ? `Characters:\n${notepadTabs.characters}` : '',
          notepadTabs.worldbuilding ? `Worldbuilding:\n${notepadTabs.worldbuilding}` : '',
          notepadTabs.plot ? `Plot:\n${notepadTabs.plot}` : ''
        ].filter(Boolean).join('\n\n');
        suggestions = await callLLMAPI(systemPrompt, notepad, currentContent, 'Suggest 3 next beats.', 1);
      }
      els.steerInput.value = suggestions;
      showToast('Generated beat suggestions', 'success');
    } catch (err) {
      showToast(`Suggestion failed: ${err.message}`, 'error');
    } finally {
      setIsGeneratingState(false);
    }
  }

  async function triggerRollingSummary(story) {
    try {
      showToast('Generating rolling memory summary...', 'warning');
      const content = story.content;
      const systemPrompt = 'Summarize the preceding events of the story concisely in third-person narrative form as a memory block. Keep it under 80 words.';
      
      let summaryText = '';
      if (settings.demoMode) {
        summaryText = 'The protagonist arrived at the mysterious location, discovering early clues about the lingering threat and establishing their initial objective.';
      } else {
        summaryText = await callLLMAPI(systemPrompt, '', content, 'Summarize the recent events.', 1);
      }

      // Count existing summaries to determine index n
      const existingCount = (content.match(/SUMMARY\^\d+:/g) || []).length + 1;
      const summaryBlock = `SUMMARY^${existingCount}: ${summaryText.trim()}`;

      // Insert summary block before the last 2 paragraphs
      const paragraphs = content.split(/\n\n+/);
      if (paragraphs.length > 2) {
        paragraphs.splice(paragraphs.length - 2, 0, summaryBlock);
        story.content = paragraphs.join('\n\n');
      } else {
        story.content = summaryBlock + '\n\n' + content;
      }
      showToast(`Memory summary SUMMARY^${existingCount} added`, 'success');
    } catch (err) {
      console.error('Summary error', err);
    }
  }

  function setIsGeneratingState(generating) {
    isGenerating = generating;
    const btn = $('#btn-continue');
    if (generating) {
      btn.classList.add('loading');
      btn.disabled = true;
    } else {
      btn.classList.remove('loading');
      btn.disabled = false;
    }
  }

  // --- LLM API Client ---
  async function callLLMAPI(systemPrompt, notepad, storyContent, steer, paragraphCount) {
    const url = `${settings.apiUrl.replace(/\/$/, '')}/chat/completions`;
    
    let messages = [
      { role: 'system', content: systemPrompt }
    ];

    if (notepad) {
      messages.push({ role: 'system', content: `[Notepad / Lore Notes]:\n${notepad}` });
    }

    // Keep last ~4000 chars of story content to fit context
    const truncatedContent = storyContent.length > 4000 ? storyContent.substring(storyContent.length - 4000) : storyContent;
    messages.push({ role: 'user', content: `[Story So Far]:\n${truncatedContent}` });

    if (steer) {
      messages.push({ role: 'user', content: `[Steering / Next Beat]: ${steer}\n\nWrite exactly ${paragraphCount} rich narrative paragraphs expanding this beat while strictly matching the preceding style and POV.` });
    } else {
      messages.push({ role: 'user', content: `Continue the story naturally for exactly ${paragraphCount} rich narrative paragraphs, maintaining the exact tone and POV.` });
    }

    const payload = {
      model: settings.model,
      messages,
      temperature: settings.temperature,
      max_tokens: settings.maxTokens,
      stream: false
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.apiKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`API Error ${res.status}: ${errBody}`);
    }

    const data = await res.json();
    return data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content.trim() : '';
  }

  // --- Mock Writer Mode for Instant Offline Testing ---
  async function mockGenerateWriterResponse(storyContent, steer, paragraphCount, systemPrompt) {
    await new Promise(resolve => setTimeout(resolve, 1200)); // simulate latency
    const actionText = steer ? `focusing on "${steer}"` : 'continuing the narrative thread';
    
    const paragraphs = [];
    for (let i = 1; i <= paragraphCount; i++) {
      paragraphs.push(`The air grew thick with anticipation as the shadows lengthened across the stone floor, ${actionText}. Every heartbeat echoed like a drum in the stillness, carrying the weight of unsaid words and lingering shadows. Through the haze of uncertainty, a new path forward began to materialize, demanding absolute resolve.`);
    }
    return paragraphs.join('\n\n');
  }

  // --- Image Generation ---
  async function handleGenerateImage() {
    const prompt = els.imagePrompt.value.trim();
    const endpoint = els.imageEndpoint.value.trim();
    const model = els.imageModel.value.trim();

    if (!prompt) {
      showToast('Please enter an image prompt', 'error');
      return;
    }

    if (!endpoint || settings.demoMode) {
      // Demo mode image placeholder
      els.generatedImage.src = `https://picsum.photos/seed/${encodeURIComponent(prompt)}/800/500`;
      els.imageResult.classList.remove('hidden');
      showToast('Generated demo scene illustration', 'success');
      return;
    }

    showToast('Generating image...', 'warning');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model: model || 'dall-e-3',
          prompt,
          n: 1,
          size: '1024x1024'
        })
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const imageUrl = data.data && data.data[0] ? (data.data[0].url || data.data[0].b64_json) : '';
      if (imageUrl) {
        els.generatedImage.src = imageUrl.startsWith('http') ? imageUrl : `data:image/png;base64,${imageUrl}`;
        els.imageResult.classList.remove('hidden');
        showToast('Image generated successfully!', 'success');
      } else {
        throw new Error('No image URL in response');
      }
    } catch (err) {
      showToast(`Image generation failed: ${err.message}`, 'error');
    }
  }

  // --- Utility Helpers ---
  function downloadFile(filename, content, contentType) {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename}`, 'success');
  }

  function exportToMarkdown(story) {
    const lines = [
      `# ${escapeHtml(story.title)}`,
      '',
      `**System Prompt:** ${escapeHtml(story.systemPrompt || '')}`,
      '',
      `**Tags:** ${(story.tags || []).join(', ')}`,
      '',
      `**Notepad:**`,
      '',
      `### Characters`,
      escapeHtml(story.notepadTabs?.characters || story.notepad?.split('Worldbuilding:')[0]?.replace('Characters:', '') || ''),
      '',
      `### Worldbuilding`,
      escapeHtml(story.notepadTabs?.worldbuilding || story.notepad?.split('Worldbuilding:')[1]?.split('Plot:')[0] || ''),
      '',
      `### Plot Outline`,
      escapeHtml(story.notepadTabs?.plot || story.notepad?.split('Plot:')[1] || ''),
      '',
      `---`,
      '',
      `## Story`,
      ''
    ];
    
    const content = getCleanStoryContent();
    const paragraphs = content.split(/\n\n+/);
    
    for (const p of paragraphs) {
      const trimmed = p.trim();
      if (!trimmed) continue;
      
      const summaryMatch = trimmed.match(/^(SUMMARY\^\d+):\s*([\s\S]*)$/i);
      if (summaryMatch) {
        lines.push(`> **${escapeHtml(summaryMatch[1])}**`);
        lines.push(`> ${escapeHtml(summaryMatch[2])}`);
        lines.push('');
      } else {
        lines.push(escapeHtml(trimmed));
        lines.push('');
      }
    }
    
    return lines.join('\n');
  }

  function exportToHTML(story) {
    const content = getCleanStoryContent();
    const paragraphs = content.split(/\n\n+/);
    
    let htmlContent = '';
    for (const p of paragraphs) {
      const trimmed = p.trim();
      if (!trimmed) continue;
      
      const summaryMatch = trimmed.match(/^(SUMMARY\^\d+):\s*([\s\S]*)$/i);
      if (summaryMatch) {
        htmlContent += `<div class="summary-block"><div class="summary-header">${escapeHtml(summaryMatch[1])}</div>${escapeHtml(summaryMatch[2])}</div>\n`;
      } else {
        htmlContent += `<p>${escapeHtml(trimmed)}</p>\n`;
      }
    }
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(story.title)}</title>
  <style>
    body { font-family: Georgia, serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; line-height: 1.8; color: #333; }
    h1 { color: #222; border-bottom: 2px solid #60a5fa; padding-bottom: 0.5rem; }
    .meta { color: #666; font-size: 0.9rem; margin-bottom: 2rem; }
    .notepad { background: #f9f9f9; padding: 1rem; border-radius: 8px; margin: 1rem 0; font-size: 0.9rem; }
    .summary-block { background: #eef3fb; border-left: 4px solid #60a5fa; padding: 1rem; margin: 1rem 0; border-radius: 0 8px 8px 0; color: #334; }
    .summary-header { font-weight: bold; color: #2563eb; margin-bottom: 0.5rem; text-transform: uppercase; font-size: 0.8rem; letter-spacing: 0.05em; }
    hr { border: none; border-top: 1px solid #ddd; margin: 2rem 0; }
  </style>
</head>
<body>
  <h1>${escapeHtml(story.title)}</h1>
  <div class="meta">
    <p><strong>System Prompt:</strong> ${escapeHtml(story.systemPrompt || '')}</p>
    <p><strong>Tags:</strong> ${(story.tags || []).join(', ')}</p>
    <p><strong>Word Count:</strong> ${getCleanStoryContent().trim().split(/\s+/).length}</p>
  </div>
  <div class="notepad">
    <h3>Notepad</h3>
    <h4>Characters</h4><p>${escapeHtml(story.notepadTabs?.characters || '')}</p>
    <h4>Worldbuilding</h4><p>${escapeHtml(story.notepadTabs?.worldbuilding || '')}</p>
    <h4>Plot Outline</h4><p>${escapeHtml(story.notepadTabs?.plot || '')}</p>
  </div>
  <hr>
  ${htmlContent}
</body>
</html>`;
  }

  function showToast(message, type = 'success', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    
    // Force reflow then show
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  function updateAutosaveIndicator(state) {
    if (!els.autosaveIndicator) return;
    els.autosaveIndicator.className = `autosave-indicator ${state}`;
    if (state === 'saving') {
      els.autosaveIndicator.textContent = '● Saving…';
    } else if (state === 'saved') {
      els.autosaveIndicator.textContent = '● Saved';
    }
    clearTimeout(autosaveIndicatorTimer);
    if (state === 'saved') {
      autosaveIndicatorTimer = setTimeout(() => {
        els.autosaveIndicator.textContent = '● Saved';
        els.autosaveIndicator.className = 'autosave-indicator saved';
      }, 2000);
    }
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
