/**
 * API client for Story Co-Writer Agent backend.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || `API error: ${res.status}`);
  }
  return res.json();
}

// ===== Stories =====
export const createStory = (data: StoryCreateInput) =>
  request<Story>('/stories/create', { method: 'POST', body: JSON.stringify(data) });

export const getStories = () =>
  request<Story[]>('/stories');

export const getStory = (id: number) =>
  request<Story>(`/stories/${id}`);

export const updateStory = (id: number, data: Partial<StoryCreateInput>) =>
  request<Story>(`/stories/${id}`, { method: 'PUT', body: JSON.stringify(data) });

// ===== Characters =====
export const createCharacter = (data: CharacterCreateInput) =>
  request<Character>('/characters/create', { method: 'POST', body: JSON.stringify(data) });

export const getCharacters = (storyId?: number) =>
  request<Character[]>(`/characters${storyId ? `?story_id=${storyId}` : ''}`);

export const updateCharacter = (id: number, data: Partial<CharacterCreateInput>) =>
  request<Character>(`/characters/${id}`, { method: 'PUT', body: JSON.stringify(data) });

// ===== Chapters =====
export const createChapter = (data: ChapterCreateInput) =>
  request<Chapter>('/chapters/create', { method: 'POST', body: JSON.stringify(data) });

export const getChapters = (storyId: number) =>
  request<Chapter[]>(`/chapters/${storyId}`);

// ===== Story Bible =====
export const updateStoryBible = (data: StoryBibleCreateInput) =>
  request<StoryBibleEntry>('/story-bible/update', { method: 'POST', body: JSON.stringify(data) });

export const getStoryBible = (storyId: number) =>
  request<StoryBibleEntry[]>(`/story-bible/${storyId}`);

// ===== Relationships =====
export const createRelationship = (data: RelationshipCreateInput) =>
  request<Relationship>('/relationships/create', { method: 'POST', body: JSON.stringify(data) });

export const getRelationships = (storyId: number) =>
  request<Relationship[]>(`/relationships/${storyId}`);

// ===== World Rules =====
export const createWorldRule = (data: WorldRuleCreateInput) =>
  request<WorldRule>('/world-rules/create', { method: 'POST', body: JSON.stringify(data) });

export const getWorldRules = (storyId: number) =>
  request<WorldRule[]>(`/world-rules/${storyId}`);

// ===== Timeline =====
export const createTimelineEvent = (data: TimelineEventCreateInput) =>
  request<TimelineEvent>('/timeline/create', { method: 'POST', body: JSON.stringify(data) });

export const getTimeline = (storyId: number) =>
  request<TimelineEvent[]>(`/timeline/${storyId}`);

export const updateTimelineEvent = (id: number, data: Partial<TimelineEventCreateInput>) =>
  request<TimelineEvent>(`/timeline/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteTimelineEvent = (id: number) =>
  request<{ message: string }>(`/timeline/${id}`, { method: 'DELETE' });

// ===== Generation =====
export const generateScene = (data: GenerateSceneInput) =>
  request<GenerationResponse>('/generate-scene', { method: 'POST', body: JSON.stringify(data) });

export const generateDialogue = (data: GenerateDialogueInput) =>
  request<GenerationResponse>('/generate-dialogue', { method: 'POST', body: JSON.stringify(data) });

export const generateStory = (data: GenerateStoryInput) =>
  request<GenerationResponse>('/generate-story', { method: 'POST', body: JSON.stringify(data) });

export const chatWithStory = (data: ChatInput) =>
  request<GenerationResponse>('/chat', { method: 'POST', body: JSON.stringify(data) });

// ===== Continuity =====
export const runContinuityCheck = (data: ContinuityCheckInput) =>
  request<ContinuityCheckResponse>('/continuity-check', { method: 'POST', body: JSON.stringify(data) });

export const getContinuityReports = (storyId: number) =>
  request<ContinuityReport[]>(`/continuity-report/${storyId}`);

// ===== Dashboard =====
export const getDashboardStats = () =>
  request<DashboardStats>('/dashboard/stats');

// ===== Type imports (used above) =====
import type {
  Story, StoryCreateInput, Character, CharacterCreateInput,
  Chapter, ChapterCreateInput, StoryBibleEntry, StoryBibleCreateInput,
  Relationship, RelationshipCreateInput, WorldRule, WorldRuleCreateInput,
  TimelineEvent, TimelineEventCreateInput, GenerateSceneInput,
  GenerateDialogueInput, GenerateStoryInput, ChatInput,
  GenerationResponse, ContinuityCheckInput, ContinuityCheckResponse,
  ContinuityReport, DashboardStats,
} from './types';
