import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_OVERRIDES,
  applyReadmeOverrides,
  applyWorkflowOverrides,
  computeDocumentStats,
  extractOutline,
  sanitizeEmail,
  sanitizeHandle,
} from './readmeTransform';

const SAMPLE_README = `
<p align="center">
  <a href="https://linkedin.com/in/your-linkedin-username"><img src="https://img.shields.io/badge/LinkedIn" /></a>
  <a href="mailto:your-email@example.com"><img src="https://img.shields.io/badge/Email" /></a>
  <img src="https://komarev.com/ghpvc/?username=koshtI-JI" />
</p>

### \`01.\` About Me
### \`02.\` Featured Projects
`;

const SAMPLE_WORKFLOW = `
      - name: Generate snake
        uses: Platane/snk/svg-only@v3
        with:
          github_user_name: koshtI-JI
`;

test('sanitizeHandle strips unsafe characters and falls back when empty', () => {
  assert.equal(sanitizeHandle('om-koshti', 'fallback'), 'om-koshti');
  assert.equal(sanitizeHandle('  "bad<script>" ', 'fallback'), 'badscript');
  assert.equal(sanitizeHandle('   ', 'fallback'), 'fallback');
});

test('sanitizeEmail accepts valid emails and falls back on malformed values', () => {
  assert.equal(sanitizeEmail('omkoshti8@gmail.com', 'default@example.com'), 'omkoshti8@gmail.com');
  assert.equal(sanitizeEmail('not-an-email', 'default@example.com'), 'default@example.com');
  assert.equal(sanitizeEmail('', 'default@example.com'), 'default@example.com');
});

test('applyReadmeOverrides updates linkedin, email, and github username cleanly', () => {
  const result = applyReadmeOverrides(SAMPLE_README, {
    githubUsername: 'om-dev',
    linkedinHandle: 'om-koshti',
    email: 'omkoshti8@gmail.com',
  });

  assert.match(result, /https:\/\/linkedin\.com\/in\/om-koshti/);
  assert.match(result, /mailto:omkoshti8@gmail\.com/);
  assert.match(result, /username=om-dev/);
  assert.doesNotMatch(result, /your-linkedin-username/);
  assert.doesNotMatch(result, /your-email@example\.com/);
});

test('applyReadmeOverrides keeps defaults when values are empty or invalid', () => {
  const result = applyReadmeOverrides(SAMPLE_README, {
    githubUsername: '   ',
    linkedinHandle: '',
    email: 'invalid',
  });

  assert.match(result, /https:\/\/linkedin\.com\/in\/your-linkedin-username/);
  assert.match(result, /mailto:your-email@example\.com/);
  assert.match(result, /username=koshtI-JI/);
});

test('applyWorkflowOverrides updates both github_user_name and USERNAME keys', () => {
  const updatedSnake = applyWorkflowOverrides(SAMPLE_WORKFLOW, 'custom-user');
  assert.match(updatedSnake, /github_user_name: custom-user/);
  assert.equal(applyWorkflowOverrides(SAMPLE_WORKFLOW, DEFAULT_OVERRIDES.githubUsername), SAMPLE_WORKFLOW);

  const sample3d = '          USERNAME: koshtI-JI\n';
  const updated3d = applyWorkflowOverrides(sample3d, 'custom-user');
  assert.match(updated3d, /USERNAME: custom-user/);
});

test('applyReadmeOverrides updates guestbook issue repository links when username changes', () => {
  const guestbookMd =
    '[Sign](https://github.com/koshtI-JI/koshtI-JI/issues/new?title=guestbook%3A+Hi)';
  const result = applyReadmeOverrides(guestbookMd, {
    githubUsername: 'alex-dev',
    linkedinHandle: 'alex',
    email: 'alex@example.com',
  });
  assert.match(result, /https:\/\/github\.com\/alex-dev\/alex-dev\/issues\/new/);
});

test('extractOutline parses headings and computeDocumentStats counts embeds', () => {
  const outline = extractOutline(SAMPLE_README);
  assert.deepEqual(outline, [
    { id: '01-about-me', label: '01. About Me' },
    { id: '02-featured-projects', label: '02. Featured Projects' },
  ]);

  const stats = computeDocumentStats(SAMPLE_README);
  assert.equal(stats.sections, 2);
  assert.equal(stats.externalEmbeds, 3);
  assert.ok(stats.lines > 5);
});
