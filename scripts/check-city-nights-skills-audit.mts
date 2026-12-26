#!/usr/bin/env npx tsx
/** Ensures skills-audit docs and repo skills exist (agent workflow). */
import { existsSync } from 'node:fs';

const paths = [
  'docs/CITY_NIGHTS_SKILLS_AUDIT.md',
  'docs/DRIVE_WORLD_STATUS.md',
  'docs/CITY_NIGHTS_PLAYBOOK.md',
  'drive-world/CLAUDE.md',
  '.claude/skills/city-nights-gamefeel/SKILL.md',
  '.claude/skills/playcanvas-gamedev-router/SKILL.md',
  '.claude/skills/gamedev-skills-upstream/SKILL.md',
  'tools/reference/deepnight-gamefeel/bootstrap.sh',
  'tools/awesome-gamedev-agent-skills/CHERRY_PICK.md'
];

for (const p of paths) {
  if (!existsSync(p)) {
    console.error(`✗ missing ${p}`);
    process.exit(1);
  }
}

console.log('check-city-nights-skills-audit: ok');