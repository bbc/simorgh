import clsx from 'clsx';
import pixelsToRem from '#app/utilities/pixelsToRem';
import type { PromotionalBannerProps } from './index.types';
import styles from './index.module.scss';
import { Close } from '../icons';
import Text from '../Text';
import Paragraph from '../Paragraph';
import Heading from '../Heading';
import VisuallyHiddenText from '../VisuallyHiddenText';

const CLOSE_ICON_SIZE = `${pixelsToRem(14)}rem`;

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
    <aside className={styles.banner} role="complementary" aria-labelledby={id}>
      <VisuallyHiddenText as="strong" id={id}>
        {bannerLabel}
      </VisuallyHiddenText>
      <div className={styles.innerContainer}>
        <div className={styles.content}>
          <div className={styles.textContainer}>
            <Heading level={2} className={styles.title} size="paragon">
              {title}
            </Heading>
            <Paragraph className={styles.description} size="longPrimer">
              {description}
            </Paragraph>
          </div>

          <div className={styles.actionsContainer}>
            {children ?? (
              <>
                {primaryButton && (
                  <Text
                    as="button"
                    type="button"
                    className={clsx(
                      'focusIndicatorInvert',
                      styles.primaryButton,
                    )}
                    onClick={onPrimaryClick}
                    size="bodyCopy"
                    fontVariant="sansBold"
                  >
                    <span className={styles.shortText}>
                      {primaryButton.text}
                    </span>
                    {primaryButton.longText && (
                      <span className={styles.longText}>
                        {primaryButton.longText}
                      </span>
                    )}
                  </Text>
                )}

                {primaryButton && secondaryButton && (
                  <Paragraph size="bodyCopy" className={styles.dividerText}>
                    {buttonSeparatorText}
                  </Paragraph>
                )}

                {secondaryButton && (
                  <Text
                    as="button"
                    type="button"
                    className={clsx(
                      'focusIndicatorInvert',
                      styles.secondaryButton,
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
            className={styles.closeButton}
            onClick={onClose}
          >
            <VisuallyHiddenText>{closeLabel}</VisuallyHiddenText>
            <Close
              className={styles.closeButtonIcon}
              width={CLOSE_ICON_SIZE}
              height={CLOSE_ICON_SIZE}
              isInverted
            />
          </Text>
        )}
      </div>
    </aside>
  );
};

export default PromotionalBanner;
