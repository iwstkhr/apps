import type { AnswerStatus, AnswerView, Candidate } from './types';

/** The response's status for a candidate. undefined when the response has no choice for it. */
export function statusOf(answer: AnswerView, candidateId: string): AnswerStatus | undefined {
  return answer.choices.find((choice) => choice.candidateId === candidateId)?.status;
}

export type CandidateTally = {
  candidate: Candidate;
  yes: number;
  maybe: number;
  no: number;
  /** Score used for sorting: attending = 1 point, undecided = 0.5 points. */
  score: number;
};

/**
 * Totals per candidate, in the order of candidates. Used to highlight the leading candidates.
 */
export function summarize(
  candidates: readonly Candidate[],
  answers: readonly AnswerView[],
): CandidateTally[] {
  return candidates.map((candidate) => {
    const tally: CandidateTally = { candidate, yes: 0, maybe: 0, no: 0, score: 0 };

    for (const answer of answers) {
      const status = statusOf(answer, candidate.id);
      if (status === 'YES') tally.yes += 1;
      else if (status === 'MAYBE') tally.maybe += 1;
      else if (status === 'NO') tally.no += 1;
    }

    tally.score = tally.yes + tally.maybe * 0.5;
    return tally;
  });
}

/** The ids of the highest-scoring candidates (several if tied). Empty when there are no responses or nobody can attend. */
export function bestCandidateIds(
  tallies: readonly CandidateTally[],
  answerCount: number,
): Set<string> {
  if (answerCount === 0 || tallies.length === 0) return new Set();

  const best = Math.max(...tallies.map((tally) => tally.score));
  if (best === 0) return new Set();

  return new Set(
    tallies.filter((tally) => tally.score === best).map((tally) => tally.candidate.id),
  );
}
