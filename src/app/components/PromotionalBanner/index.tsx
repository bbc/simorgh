import clsx from 'clsx';
import type { PromotionalBannerProps } from './index.types';
import styles from './index.styles';
import textStyles from './index.module.scss';
import { Close } from '../icons';
import Text from '../Text';
import Paragraph from '../Paragraph';
import Heading from '../Heading';
import VisuallyHiddenText from '../VisuallyHiddenText';

const PromotionalBanner = ({
  title,
  description,
  isDismissible = true,
  buttonSeparatorText,
  primaryButton,
  secondaryButton,
  onClose,
  onPrimaryClick,
  onSecondaryClick,
  bannerLabel,
  closeLabel,
  id = 'promotional-banner',
  children,
}: PromotionalBannerProps) => {
  return (
    <aside css={styles.banner} role="complementary" aria-labelledby={id}>
      <VisuallyHiddenText as="strong" id={id}>
        {bannerLabel}
      </VisuallyHiddenText>
      <div css={styles.innerContainer}>
        <div css={styles.content}>
          <div css={styles.textContainer}>
            <Heading
              level={2}
              className={textStyles.title}
              css={styles.title}
              size="paragon"
            >
              {title}
            </Heading>
            <Paragraph
              className={textStyles.description}
              css={styles.description}
              size="longPrimer"
            >
              {description}
            </Paragraph>
          </div>

          <div css={styles.actionsContainer}>
            {children ?? (
              <>
                {primaryButton && (
                  <Text
                    as="button"
                    type="button"
                    css={styles.primaryButton}
                    className={clsx(
                      'focusIndicatorInvert',
                      textStyles.primaryButton,
                    )}
                    onClick={onPrimaryClick}
                    size="bodyCopy"
                    fontVariant="sansBold"
                  >
                    <span className="short-text">{primaryButton.text}</span>
                    {primaryButton.longText && (
                      <span className="long-text">
                        {primaryButton.longText}
                      </span>
                    )}
                  </Text>
                )}

                {primaryButton && secondaryButton && (
                  <Paragraph size="bodyCopy" className={textStyles.dividerText}>
                    {buttonSeparatorText}
                  </Paragraph>
                )}

                {secondaryButton && (
                  <Text
                    as="button"
                    type="button"
                    css={styles.secondaryButton}
                    className={clsx(
                      'focusIndicatorInvert',
                      textStyles.secondaryButton,
                    )}
                    size="bodyCopy"
                    fontVariant="sansBold"
                    onClick={onSecondaryClick}
                  >
                    {secondaryButton?.text}
                  </Text>
                )}
              </>
            )}
          </div>
        </div>
        {isDismissible && onClose && (
          <Text
            as="button"
            type="button"
            css={styles.closeButton}
            className={textStyles.closeButton}
            onClick={onClose}
          >
            <VisuallyHiddenText>{closeLabel}</VisuallyHiddenText>
            <Close css={styles.closeButtonIcon} isInverted />
          </Text>
        )}
      </div>
    </aside>
  );
};

export default PromotionalBanner;
