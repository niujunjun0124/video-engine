import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const storiesDir = path.resolve('stories');
const outDir = path.resolve('out');
fs.mkdirSync(outDir, { recursive: true });

const storyFiles = fs
  .readdirSync(storiesDir)
  .filter((f) => f.endsWith('.json') && !f.startsWith('template-'));

if (storyFiles.length === 0) {
  console.log('No story JSON files found in stories/.');
  process.exit(0);
}

for (const file of storyFiles) {
  const storyPath = path.join(storiesDir, file);
  const story = JSON.parse(fs.readFileSync(storyPath, 'utf-8'));
  const outputFile = path.join(outDir, `${story.projectId || path.parse(file).name}.mp4`);

  // Remotion expects the root component props shape: { story: Storyboard }
  const propsPayload = JSON.stringify({ story });

  console.log(`\n[Batch Render] Rendering ${file} -> ${outputFile}`);
  execFileSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    [
      'remotion',
      'render',
      'src/index.ts',
      'EpicVectorVideo',
      outputFile,
      `--props=${propsPayload}`,
    ],
    { stdio: 'inherit' }
  );
}

console.log('\n[Batch Render] All videos completed!');
