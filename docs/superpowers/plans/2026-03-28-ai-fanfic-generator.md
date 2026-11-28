# AI Fanfic Generator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a robust, responsive clone of the Perchance AI Fanfic Generator web application in Next.js (App Router) & Tailwind CSS, fully usable on Android and Windows browsers, featuring story continuation, custom summary memory management blocks, tags, tools, notepad, audio player, and local storage persistence.

**Architecture:** A single-page Next.js application with client-side React state management, Tailwind CSS for the dark retro UI, localStorage persistence for stories/notepad/settings, a lightweight client-side audio player, and an API route (`/api/generate`) that connects to AI providers (supporting user-provided API keys or free/BYOK endpoints).

**Tech Stack:** Next.js 16 (App Router), Tailwind CSS, Lucide React (for icons), TypeScript.

**Spec:** AI Fanfic Generator Clone (Perchance-style interactive story continuation app).

## Global Constraints

- Must work seamlessly on mobile (Android Chrome/Firefox) and desktop (Windows Chrome/Edge/Firefox) browsers.
- Fully responsive dark mode retro UI matching Perchance style (dark background `#121212`, card containers `#1e1e1e`, amber/cyan accents).
- Client-side persistence for all user text, stories, summaries, and settings.

## Review Focus

1. **Mobile touch targets & keyboard overlay:** Ensure buttons and textarea inputs do not get obscured by mobile virtual keyboards.
2. **Summary memory block tampering:** Prevent breakage if user edits or deletes summary blocks.
3. **API error handling:** Graceful fallback if AI generation fails or API key is missing.
4. **Local storage quota / persistence loss:** Handle quota exceeded errors gracefully.
5. **Audio player stability:** Ensure audio handles unsupported formats or missing sources without throwing uncaught exceptions.

---

### Task 1: Project Scaffolding & Tailwind Setup

**Files:**
- Create: `package.json`, `tailwind.config.ts`, `postcss.config.js`, `src/app/globals.css`, `src/app/layout.tsx`
- Test: `src/__tests__/app.test.tsx`

**Interfaces:**
- Consumes: None
- Produces: Base layout and Tailwind configuration.

- [ ] **Step 1: Initialize Next.js project structure and configuration files**
- [ ] **Step 2: Configure Tailwind CSS with dark theme colors**
- [ ] **Step 3: Create root layout with viewport meta tags for mobile browsers**
- [ ] **Step 4: Verify build and test compilation**

### Task 2: Core UI Components & Drawers (Stories, Notepad, Tags, Tools)

**Files:**
- Create: `src/components/Navbar.tsx`, `src/components/Drawer.tsx`, `src/components/Notepad.tsx`, `src/components/SettingsModal.tsx`
- Test: `src/__tests__/components.test.tsx`

**Interfaces:**
- Consumes: Tailwind setup
- Produces: Reusable navigation and collapsible drawers (Stories, Notepad, Tools, Tags).

- [ ] **Step 1: Build collapsible Drawer component for top bars (Stories, Notepad, Tags, Tools)**
- [ ] **Step 2: Build Notepad component with auto-save to localStorage**
- [ ] **Step 3: Build Settings modal for API key and model selection**
- [ ] **Step 4: Test component rendering**

### Task 3: Story Editor & Summary Memory Blocks

**Files:**
- Create: `src/components/StoryEditor.tsx`, `src/utils/storage.ts`
- Test: `src/__tests__/story.test.ts`

**Interfaces:**
- Consumes: Storage utility
- Produces: Interactive story editor with editable paragraphs and summary blocks.

- [ ] **Step 1: Implement localStorage helper for stories, settings, and notepad**
- [ ] **Step 2: Build StoryEditor component with paragraph list, edit, delete, and feedback buttons**
- [ ] **Step 3: Implement automatic SUMMARY^N injection and parsing**
- [ ] **Step 4: Test storage and story state management**

### Task 4: AI Generation API & Continue Story Logic

**Files:**
- Create: `src/app/api/generate/route.ts`, `src/hooks/useStoryGeneration.ts`
- Test: `src/__tests__/api.test.ts`

**Interfaces:**
- Consumes: Story state
- Produces: Backend API route for text completion and client-side generation hook.

- [ ] **Step 1: Implement `/api/generate` route supporting OpenAI-compatible endpoints & free/BYOK keys**
- [ ] **Step 2: Implement `useStoryGeneration` hook with paragraph count and streaming/completion handling**
- [ ] **Step 3: Wire "continue story" button and loading indicator**
- [ ] **Step 4: Test API endpoint response handling**

### Task 5: Music Player & Export/Import Controls

**Files:**
- Create: `src/components/MusicPlayer.tsx`, `src/components/ExportToolbar.tsx`
- Test: `src/__tests__/extras.test.tsx`

**Interfaces:**
- Consumes: Story editor state
- Produces: Background music player and save/load/share buttons.

- [ ] **Step 1: Build MusicPlayer component with tracks, play/pause, loop, and volume**
- [ ] **Step 2: Build ExportToolbar with "save story", "load", "share", and "copy story (no summaries)"**
- [ ] **Step 3: Integrate everything into `src/app/page.tsx`**
- [ ] **Step 4: End-to-end verification build and test run**
