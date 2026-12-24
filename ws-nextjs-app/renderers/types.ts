import { HTMLAttributes, ReactElement, ReactNode } from 'react';

export type BaseRendererProps = {
  helmetMetaTags: ReactNode;
  helmetLinkTags: ReactElement;
  helmetScriptTags: ReactNode;
  htmlAttrs: HTMLAttributes<HTMLHtmlElement>;
  html?: string;
  ids?: string[];
  styles: string;
  title: ReactElement;
};
