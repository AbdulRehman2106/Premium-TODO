name: code-review
description: "Multi-agent code review — checks correctness, security, performance, and style on the current diff. Run before merging."
phases:
  - title: Review
  - title: Verify
---

// Code review workflow: fetch diff, fan-out to specialized reviewers, adversarial verify findings

export const meta = {
  name: 'code-review',
  description: 'Multi-agent code review for correctness, security, and quality',
  phases: [{ title: 'Review' }, { title: 'Verify' }],
};

const DIMENSIONS = [
  { key: 'bugs', prompt: 'Review the current diff for correctness bugs, logic errors, and edge cases. Be specific — report actual bugs, not style preferences.' },
  { key: 'security', prompt: 'Review the current diff for security vulnerabilities: XSS, SQL injection, auth bypass, CSRF, hardcoded secrets, unsafe crypto.' },
  { key: 'performance', prompt: 'Review the current diff for performance issues: N+1 queries, unnecessary re-renders, large bundle additions, sync blocking in async code.' },
];

const results = await pipeline(
  DIMENSIONS,
  d => agent(d.prompt, { label: `review:${d.key}`, phase: 'Review' }),
  review => review.finding  ? agent(`Verify this finding: ${review}`, { phase: 'Verify' }) : null
);
