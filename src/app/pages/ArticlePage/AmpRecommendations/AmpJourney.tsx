import { PropsWithChildren } from 'react';
import { Helmet } from 'react-helmet';
import {
  AMP_LIST_JS,
  AMP_MUSTACHE_JS,
  AMP_SCRIPT_JS,
} from '#app/lib/amp/boilerplate';
import generateCSPHash from '#app/components/MostRead/utilities/generateCSPHash';
import styles from './index.module.scss';

const AmpJourney = ({
  id,
  script,
  title,
  children,
}: PropsWithChildren<{ id: string; script: string; title: string }>) => (
  <>
    <Helmet>
      {AMP_LIST_JS}
      {AMP_MUSTACHE_JS}
      {AMP_SCRIPT_JS}
      <meta
        name="amp-script-src"
        content={generateCSPHash({
          script,
          sha: 'sha384',
          encoding: 'utf8',
          base: 'base64',
        })}
      />
    </Helmet>
    <Helmet
      script={[
        {
          id: `${id}-script`,
          type: 'text/plain',
          target: 'amp-script',
          innerHTML: script,
        },
      ]}
    />
    <amp-script id={`${id}-data`} script={`${id}-script`} {...{ nodom: '' }} />
    <amp-list
      src={`amp-script:${id}-data.getRemoteData`}
      items="items"
      max-items={1}
      layout="fixed-height"
      width="auto"
      height="300"
      aria-live="off"
      {...{ binding: 'no', noloading: '', 'single-item': '' }}
    >
      <template {...{ type: 'amp-mustache' }}>
        {'{{#hasItems}}'}
        {children}
        {'{{/hasItems}}'}
      </template>
      <button type="button" className={styles.overflow} {...{ overflow: '' }}>
        {title}
      </button>
    </amp-list>
  </>
);

export default AmpJourney;
