export interface LiveLabelProps extends TextProps {
  className?: string;
  pulseVariant?: 'standard' | 'firstPromo';
}

export interface TextProps {
  className?: string;
  offScreenText?: string;
  lang?: string;
  id?: string;
}

export interface PulseProps {
  className?: string;
  width: string;
  height: string;
}
