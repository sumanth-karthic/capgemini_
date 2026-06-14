/**
 * TypeScript types for Story Co-Writer Agent.
 */

// ===== Story =====
export interface Story {
  id: number;
  title: string;
  genre: string;
  tone: string;
  pov: string;
  creativity_level: number;
  synopsis: string | null;
  setting: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface StoryCreateInput {
  title: string;
  genre?: string;
  tone?: string;
  pov?: string;
  creativity_level?: number;
  synopsis?: string;
  setting?: string;
}

// ===== Character =====
export interface Character {
  id: number;
  story_id: number;
  name: string;
  role: string;
  description: string | null;
  backstory: string | null;
  traits: string[];
  created_at: string;
}

export interface CharacterCreateInput {
  story_id: number;
  name: string;
  role?: string;
  description?: string;
  backstory?: string;
  traits?: string[];
}

// ===== Chapter =====
export interface Chapter {
  id: number;
  story_id: number;
  chapter_number: number;
  title: string | null;
  content: string | null;
  summary: string | null;
  created_at: string;
}

export interface ChapterCreateInput {
  story_id: number;
  chapter_number: number;
  title?: string;
  content: string;
}

// ===== Story Bible =====
export interface StoryBibleEntry {
  id: number;
  story_id: number;
  category: string;
  key: string;
  value: string;
  created_at: string;
}

export interface StoryBibleCreateInput {
  story_id: number;
  category: string;
  key: string;
  value: string;
}

export interface StoryBibleUpdateInput {
  category?: string;
  key?: string;
  value?: string;
}

// ===== Relationship =====
export interface Relationship {
  id: number;
  story_id: number;
  character1_id: number;
  character2_id: number;
  relationship_type: string;
  description: string | null;
  created_at: string;
}

export interface RelationshipCreateInput {
  story_id: number;
  character1_id: number;
  character2_id: number;
  relationship_type: string;
  description?: string;
}

// ===== World Rule =====
export interface WorldRule {
  id: number;
  story_id: number;
  category: string;
  rule_name: string;
  rule_description: string;
  created_at: string;
}

export interface WorldRuleCreateInput {
  story_id: number;
  category: string;
  rule_name: string;
  rule_description: string;
}

// ===== Timeline =====
export interface TimelineEvent {
  id: number;
  story_id: number;
  chapter_id: number | null;
  event_title: string;
  event_description: string | null;
  event_order: number;
  created_at: string;
}

export interface TimelineEventCreateInput {
  story_id: number;
  chapter_id?: number;
  event_title: string;
  event_description?: string;
  event_order: number;
}

// ===== Generation =====
export interface GenerateSceneInput {
  story_id: number;
  prompt: string;
  chapter_number?: number;
}

export interface GenerateDialogueInput {
  story_id: number;
  prompt: string;
  characters?: string[];
}

export interface GenerateStoryInput {
  story_id: number;
  prompt: string;
  chapter_number?: number;
  auto_save?: boolean;
}

export interface ChatInput {
  story_id: number;
  message: string;
}

export interface ContinuityIssue {
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  message: string;
}

export interface GenerationResponse {
  content?: string | null;
  summary?: string | null;
  continuity_passed: boolean;
  continuity_score?: ContinuityScores | null;
  continuity_confidence?: number;
  validated_sources?: {
    story_bible_entries?: number;
    characters?: number;
    timeline_events?: number;
    retrieved_chapters?: number;
    total_chapters?: number;
  };
  issues: ContinuityIssue[];
  suggestions: string[];
}

// ===== Continuity =====
export interface ContinuityScores {
  character_score: number;
  timeline_score: number;
  world_rule_score: number;
  overall_score: number;
}

export interface ContinuityCheckInput {
  story_id: number;
  content: string;
  chapter_id?: number;
}

export interface ContinuityCheckResponse {
  story_id: number;
  scores: ContinuityScores;
  passed: boolean;
  continuity_confidence?: number;
  validated_sources?: {
    story_bible_entries?: number;
    characters?: number;
    timeline_events?: number;
    retrieved_chapters?: number;
    total_chapters?: number;
  };
  issues: ContinuityIssue[];
  suggestions: string[];
}

export interface ContinuityReport {
  id: number;
  story_id: number;
  chapter_id: number | null;
  character_score: number;
  timeline_score: number;
  world_rule_score: number;
  overall_score: number;
  report: Record<string, unknown>;
  created_at: string;
}

// ===== Dashboard =====
export interface DashboardStats {
  total_stories: number;
  total_characters: number;
  total_chapters: number;
  avg_continuity_score: number;
  character_consistency: number;
  timeline_consistency: number;
  world_rule_compliance: number;
  total_issues: number;
  critical_issues: number;
  warnings: number;
  recent_chapters: RecentChapter[];
}

export interface RecentChapter {
  id: number;
  story_id: number;
  chapter_number: number;
  title: string | null;
  summary: string | null;
  created_at: string | null;
}
