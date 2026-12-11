import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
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

test('repository README.md ships streamlined 01-03 sections with valid local SVG assets', () => {
  const readmePath = path.resolve(process.cwd(), 'README.md');
  const readme = fs.readFileSync(readmePath, 'utf8');
  const outline = extractOutline(readme);

  assert.deepEqual(
    outline.map((item) => item.label),
    [
      '01. Engineering Capability Radar & Core Stack',
      '02. Featured Projects & Live Deployments',
      '03. Achievements, Academics & Live Activity',
    ],
  );

  assert.doesNotMatch(readme, /ARENA:START|GUESTBOOK:START|profile-3d-contrib|Play_README_Arena/);

  const assetRefs = [...readme.matchAll(/\.\/assets\/([a-z0-9-]+\.svg)/gi)].map((m) => m[1]);
  assert.ok(assetRefs.length >= 18, 'Expected dark & light SVG pairs for blueprint, radar, projects, credentials, and footer');
  for (const filename of new Set(assetRefs)) {
    const fullPath = path.resolve(process.cwd(), 'assets', filename);
    assert.ok(fs.existsSync(fullPath), `Missing SVG asset referenced in README.md: ${filename}`);
  }
});
