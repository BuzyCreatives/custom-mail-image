import { defineConfig } from 'checkly'

export default defineConfig({
  projectName: 'Lymphoria Monitoring',
  logicalId: 'lymphoria-monitoring',
  checks: {
    locations: ['us-east-1', 'eu-west-1'],
    checkMatch: '**/*.check.ts',
    browserChecks: { testMatch: '**/*.spec.ts' },
  },
})
