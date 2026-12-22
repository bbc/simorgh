import type { ComponentType, PropsWithChildren, ReactNode } from 'react';

import styles from './index.module.scss';

const bold = ({ children }: PropsWithChildren) => <b>{children}</b>;

const italic = ({ children }: PropsWithChildren) => (
  <i className={styles.italic}>{children}</i>
);

const attributeComponents: Record<string, ComponentType<PropsWithChildren>> = {
  italic,
  bold,
};

const Fragment = ({ text = '', attributes = [] }: FragmentProps) =>
  attributes.reduce<ReactNode>((previousAttribute, attribute) => {
    const Attribute = attributeComponents[attribute];
    return Attribute ? (
      <Attribute>{previousAttribute}</Attribute>
    ) : (
      previousAttribute
    );
  }, text) || '';

type FragmentProps = {
  text?: string;
  attributes?: string[];
};

export default Fragment;
