import count from 'ramda/src/count';
import HealthFactorsMetadata from '../../DocsDecorator/types';

export const getActionCount = (metadata: HealthFactorsMetadata | undefined) => {
  const uxAccessibility = metadata?.uxAccessibilityDoc;
  const uxSwarm = metadata?.swarm;
  const acceptanceCriteria = metadata?.acceptanceCriteria;

  const getDone = action => action?.done;

  return count(
    action => typeof action === 'undefined' || !getDone(action),
    [uxAccessibility, uxSwarm, acceptanceCriteria],
  );
};

export const isExempt = (context: any) => {
  const EXEMPTED = [
    'docs',
    'hooks',
    'simorgh structure',
    'cypress',
    'coding standards',
  ];

  const kind = context?.kind as string;
  if (!kind) return false;

  const lowerCaseKind = kind.toLowerCase();

  const regexPatter = RegExp(
    EXEMPTED.map(folderName => `^${folderName}/.*`).join('|'),
    'g',
  );

  return regexPatter.test(lowerCaseKind);
};
