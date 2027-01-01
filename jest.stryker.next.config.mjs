// Stryker's Jest runner needs a single project, so ws-nextjs-app mutation
// testing runs against the jsdom "Unit Tests (Next)" project only.
// eslint-disable-next-line import/extensions
import { buildNextProject, nextUnitTests } from './jest.config.ts';

export default () => buildNextProject(nextUnitTests);
