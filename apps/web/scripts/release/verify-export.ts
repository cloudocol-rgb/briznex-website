/** Production export verification (pnpm release:verify): contents, isolation, indexing. */
import { verifyExport } from './checks.ts';
import { outDir } from './context.ts';

const problems = verifyExport(outDir);
for (const p of problems) console.error(`release:verify: ${p}`);
if (problems.length) process.exit(1);
console.log('release:verify: production export verified');
