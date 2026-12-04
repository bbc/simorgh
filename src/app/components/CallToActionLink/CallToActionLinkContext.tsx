import { createContext } from 'react';

import { FontVariant, GelFontSize } from '../../models/types/theming';

interface ContextProps {
  size?: GelFontSize;
  fontVariant?: FontVariant;
  isGlowing?: boolean;
}

const CallToActionLinkContext = createContext({} as ContextProps);
export default CallToActionLinkContext;
