# AI Story Writer & Memory Sorter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a lightning-fast, gorgeous local web app for AI story writing with collapsible summary memory blocks, clean zen typography, and local story storage.

**Architecture:** A modern single-page web app built with Vite, React, Tailwind CSS, and Lucide icons, running entirely client-side with localStorage persistence and simulated/configurable local LLM endpoints (Ollama/KoboldCPP or mock streaming).

**Tech Stack:** React, Vite, Tailwind CSS, Lucide React, LocalStorage.

**Spec:** Local AI Story Writer with Memory Summaries.

## Global Constraints
- 100% offline and private (local state / localStorage / local API ready).
- Beautiful, clutter-free typography and dark mode by default.
- Collapsible inline summary cards (`SUMMARY^1`, etc.) that can be edited in place without breaking story flow.
- One-click "Copy Story (No Summaries)" feature.

## Review Focus
1. State loss on refresh: Ensure story history and summaries persist correctly in `localStorage`.
2. Summary editing: Ensure editing a summary block updates the state immediately without collapsing or resetting cursor position.

---

### Task 1: Project Scaffolding & Tailwind Setup

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `tailwind.config.js`
- Create: `src/index.css`
- Create: `src/App.jsx`
- Create: `src/main.jsx`

- [ ] **Step 1: Initialize package.json**
- [ ] **Step 2: Configure Tailwind CSS & Vite**
- [ ] **Step 3: Build main App shell with dark zen theme**

### Task 2: Story Reading & Summary Management Components

**Files:**
- Create: `src/components/StoryCanvas.jsx`
- Create: `src/components/SummaryBlock.jsx`
- Create: `src/components/Toolbar.jsx`

- [ ] **Step 1: Implement StoryCanvas for rendering story paragraphs and inline summaries**
- [ ] **Step 2: Implement editable SummaryBlock with collapsible toggle and inline text editing**
- [ ] **Step 3: Implement clean bottom toolbar for "Continue Story", "Generate Images", and "Copy Story (No Summaries)"**

### Task 3: Persistence & Polish

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/index.css`

- [ ] **Step 1: Add localStorage auto-save and restore for story entries**
- [ ] **Step 2: Add smooth fade-in animations and gorgeous serif typography for story prose**
- [ ] **Step 3: Test full user flow and verify clean copy output without summaries**
