// Stryker's Jest runner needs a single project, so src mutation testing runs
// against the jsdom "Unit Tests" project only.
// eslint-disable-next-line import/extensions
import { buildRootProject, unitTests } from './jest.config.ts';

export default () => buildRootProject(unitTests);
