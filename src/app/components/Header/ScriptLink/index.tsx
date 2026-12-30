import { use } from 'react';
import clsx from 'clsx';
import useToggle from '#hooks/useToggle';
import { RequestContext } from '#app/contexts/RequestContext';
import { ServiceContext } from '../../../contexts/ServiceContext';
import { SERVICES_WITH_NEW_NAV } from '../../Navigation/config';
import styles from './index.module.scss';

const ScriptLink = () => {
  const { scriptLink, service } = use(ServiceContext);
  const { pathname, variant: currentVariant } = use(RequestContext);
  const { enabled: scriptLinkEnabled } = useToggle('scriptLink');

  const { text, variant: alternateVariant } = scriptLink || {};

  if (!pathname) return null;
  if (!scriptLinkEnabled) return null;
  if (!alternateVariant) return null;

  const pathPartsWithoutExtension = pathname
    .replace(/\.[^/.]+$/, '') // remove any extensions, we don't want to link to AMP pages directly
    .split('?')?.[0] // remove any query parameters
    .split('/'); // split path into parts

  const currentVariantIndex = pathPartsWithoutExtension.indexOf(
    currentVariant as string,
  );

  pathPartsWithoutExtension[currentVariantIndex] = alternateVariant;
  const pathToVariant = pathPartsWithoutExtension.join('/');
  const useNewNavigationStyles = SERVICES_WITH_NEW_NAV.includes(service);
  const linkClassName = useNewNavigationStyles
    ? styles.newNavLink
    : styles.link;
  const containerClassName = useNewNavigationStyles
    ? styles.newNavContainer
    : styles.container;

  return (
    <a
      href={pathToVariant}
      data-variant={alternateVariant}
      className={clsx(linkClassName, 'focusIndicatorRemove')}
    >
      <span className={containerClassName}>{text}</span>
    </a>
  );
};

export default ScriptLink;
