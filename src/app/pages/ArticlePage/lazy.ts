import dynamic from 'next/dynamic';
// Turbopack only preloads nested dynamic components that the page entry imports statically.
// Without this, they fail to hydrate. Keep the file in `sideEffects` in package.json.
import './dynamicComponents';

export default dynamic(() => import('./ArticlePage'));
