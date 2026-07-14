# MemoryVerse

## Overview

MemoryVerse is a web-based memory game that evolves the classic childhood "memorize objects in a room" competition into a modern interactive experience.

The initial goal is to build a frontend-only MVP using React / Next.js and deploy it on a free platform such as Vercel. The focus is on validating the gameplay mechanic before investing in backend infrastructure or advanced features.

---

# Inspiration

The concept originated from a common childhood party game:

1. A room contains multiple objects.
2. Players are given a limited amount of time (e.g., 60 seconds) to observe the room.
3. Players leave the room and write down all objects they can remember.
4. The participant with the highest number of correct recalls wins.

MemoryVerse digitizes and expands this concept.

---

# Vision

MemoryVerse is not intended to be just another memory-training application.

The long-term vision is to combine:

* Memory challenges
* Observation skills
* Cognitive insights
* Story generation
* Personal analytics
* Multiplayer collective memory experiences

The project should remain fun and game-first, while optionally providing meaningful insights into memory and attention patterns.

---

# Phase 1 MVP (Frontend Only)

## Goal

Validate whether people enjoy the memory-room mechanic in a web browser.

### Technology

* Next.js
* React
* Tailwind CSS
* Local JSON data
* localStorage for progress tracking

### No Backend

For the initial version:

* No authentication
* No database
* No multiplayer
* No AI integration
* No server-side APIs

Everything runs in the browser.

---

# Game Mode 1: Classic Memory Room

## Gameplay Loop

### Observation Phase

* Display a room or scene containing multiple objects.
* Give players a fixed observation period.
* Example: 30–60 seconds.

### Recall Phase

* Hide the room.
* Ask the player to list all remembered objects.

### Results Phase

Show:

* Correct objects
* Missed objects
* Incorrect guesses
* Accuracy percentage
* Total score

---

# Visual Feedback

## Correct Objects

Highlight in green.

Example:

* Chair
* Clock
* Key

## Missed Objects

Highlight in red.

Example:

* Book
* Vase

## Wrong Guesses

Highlight in orange.

Example:
Player guessed:

* Umbrella

Object was not present.

---

# Difficulty System

Possible progression:

### Easy

* 10 objects
* 60 seconds

### Medium

* 20 objects
* 45 seconds

### Hard

* 30+ objects
* 30 seconds

### Expert

* Complex scenes
* Similar-looking objects
* Visual distractions

---

# Room Themes

Examples:

* Living Room
* Kitchen
* Office
* Classroom
* Library
* Detective Room
* Science Lab
* Fantasy Room

Themes can be stored as JSON scene definitions.

---

# Memory Analytics

After each game, display analytics.

## Basic Metrics

* Accuracy %
* Correct recalls
* Missed recalls
* Wrong recalls
* Time spent

## Trend Tracking

Using localStorage:

* Best score
* Average accuracy
* Daily streak
* Session history

---

# Cognitive Insights

Important:

These should be presented as game insights and NOT medical or psychological diagnoses.

Examples:

### Visual Attention

You successfully noticed a high percentage of visible objects.

### Working Memory

You recalled many items after the observation phase.

### Pattern Recognition

You remembered grouped or related objects effectively.

### Focus Consistency

Your recall accuracy remained stable across sessions.

---

# Game Feel

The game should feel satisfying and polished.

Possible additions:

* Ambient room sounds
* Countdown timer sounds
* Success sounds
* Failure sounds
* Smooth transitions
* Animated score reveal
* Color-coded feedback

---

# Phase 2: StoryVerse Mode

## Concept

Use the same memory mechanic but transform recalled objects into narrative outcomes.

Example:

Player remembers:

* Key
* Map
* Lantern

Generated outcome:

"You discovered a hidden path and uncovered an ancient secret."

---

## Story Generation

Initially use rule-based logic.

Example:

IF:

* Key + Map

THEN:

* Exploration storyline

IF:

* Clock + Candle

THEN:

* Mystery storyline

IF:

* Book + Seed

THEN:

* Growth storyline

No AI is required initially.

---

# StoryVerse Goals

Generate:

* Mini stories
* Symbolic outcomes
* Social messages
* Personalized reflections

Example:

"You focused on tools and navigation objects, suggesting a practical observation style."

These should be lightweight and fun.

---

# Phase 3: Advanced Analytics

Introduce deeper analysis:

## Object Categories

Track which objects are noticed most frequently.

Categories:

* Practical
* Emotional
* Decorative
* Survival
* Educational
* Unusual

---

## Attention Patterns

Examples:

* Frequently notices colorful objects
* Frequently notices functional objects
* Misses background details
* Strong pattern recognition

Again, these are game insights rather than scientific conclusions.

---

# Phase 4: Multiplayer (Future)

Not part of the MVP.

Potential future features:

## Competitive Mode

Players compete for highest recall score.

## Cooperative Mode

Players combine memories to reconstruct a scene.

## Collective Memory Engine

The most unique future idea.

Example:

* Four players view the same room.
* Each remembers different objects.
* Combined recall generates a shared story.
* Missing information changes outcomes.

This "collective memory" mechanic may become a defining feature of MemoryVerse.

---

# Design Principles

1. Fun first.
2. Memory game second.
3. Analytics third.
4. Story generation optional.
5. Avoid pseudo-science.
6. Keep insights playful and motivational.
7. Validate gameplay before building complexity.

---

# Initial Deliverable

A deployed web application where users can:

* View a memory room
* Memorize objects
* Submit recalled items
* Receive scores
* View highlighted results
* Track progress locally

This version should be small, polished, and easy to share with friends for feedback.

---

# Working Tagline

MemoryVerse

"Play Memory. Explore Your Mind."

Alternative:

"Every Memory Tells a Story."
