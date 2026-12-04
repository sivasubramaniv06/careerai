import { connectDB, disconnectDB } from '../config/db';
import { seedDomainsAndRoles } from './domainsAndRoles.seed';
import { seedCompanies } from './companies.seed';
import { seedQuestionsAndCoding } from './questionsAndCoding.seed';
import { seedMarketAndUsers } from './marketAndUsers.seed';

async function runSeed() {
  console.log('[CAREERAI Seed] Connecting to MongoDB...');
  await connectDB();

  const dr = await seedDomainsAndRoles();
  console.log(`[CAREERAI Seed] Domains: ${dr.domains}, Job Roles: ${dr.roles}`);

  const compCount = await seedCompanies();
  console.log(`[CAREERAI Seed] Companies: ${compCount}`);

  const qc = await seedQuestionsAndCoding();
  console.log(`[CAREERAI Seed] Skills: ${qc.skills}, Questions: ${qc.questions}, Coding Problems: ${qc.codingProblems}`);

  const mu = await seedMarketAndUsers();
  console.log(`[CAREERAI Seed] Salaries: ${mu.salaries}, Jobs: ${mu.jobs}, Users: ${mu.users}`);

  await disconnectDB();
  console.log('[CAREERAI Seed] Completed successfully!');
}

runSeed().catch((err) => {
  console.error('[CAREERAI Seed] Failed:', err);
  process.exit(1);
});
