/**
 * Domain types are shared with the server (shared/src/types.ts is the single definition).
 * API inputs and display labels are frontend-specific, so they live here.
 */
export type {
  AnswerStatus,
  AnswerView,
  Candidate,
  CandidateInput,
  Choice,
  EventView,
} from '@tsudou/shared/types';

import type { AnswerStatus, CandidateInput, Choice } from '@tsudou/shared/types';

/** Event details sent when creating or editing. */
export type EventInput = {
  title: string;
  fee: number | null;
  memo: string | null;
  candidates: CandidateInput[];
};

/** A response sent when creating or editing. */
export type AnswerInput = {
  name: string;
  message: string | null;
  choices: Choice[];
};

export const STATUS_LABEL: Record<AnswerStatus, string> = {
  YES: '参加',
  NO: '不参加',
  MAYBE: '未定',
};

export const STATUS_MARK: Record<AnswerStatus, string> = {
  YES: '○',
  NO: '×',
  MAYBE: '△',
};
