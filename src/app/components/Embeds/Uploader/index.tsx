import CallToActionLink from '#app/components/CallToActionLink';
import Paragraph from '../../Paragraph';
import Text from '../../Text';
import ctaStyles from './index.module.scss';
import styles from './index.styles';
import idSanitiser from '../../../lib/utilities/idSanitiser';

interface UploaderProps {
  blocks?: object[];
}

type UploaderBlock = {
  type?: string;
  model?: {
    blocks?: UploaderBlock[];
    text?: string;
    locator?: string;
  };
};

const Uploader = ({ blocks }: UploaderProps) => {
  if (!blocks?.length) return null;

  const uploaderData = blocks as UploaderBlock[];
  const type = uploaderData?.[0]?.type; // aresUploader
  if (type !== 'aresUploader') return null;

  const uploaderBlocks = uploaderData?.[0]?.model?.blocks ?? [];

  const titleBlock = uploaderBlocks.find(block => block.type === 'title');
  const textBlock = uploaderBlocks.find(block => block.type === 'text');
  const linkBlock = uploaderBlocks.find(block => block.type === 'link');

  const title =
    titleBlock?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.text ?? '';

  const text =
    textBlock?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.text ?? '';

  const linkText =
    linkBlock?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.blocks?.[0]?.model
      ?.text ?? '';

  const linkAddress =
    linkBlock?.model?.blocks?.[0]?.model?.blocks?.[0]?.model?.blocks?.[0]?.model
      ?.locator ?? '';

  const id = idSanitiser(title);

  return (
    <section role="region" aria-labelledby={id} css={styles.container}>
      <div css={styles.card}>
        <Text as="strong" fontVariant="sansBold" size="paragon" id={id}>
          {title}
        </Text>
        <Paragraph className={ctaStyles.text}>{text}</Paragraph>
        <div css={styles.linkContainer}>
          <CallToActionLink
            url={linkAddress}
            className={ctaStyles.callToActionLink}
          >
            <CallToActionLink.ButtonLikeWrapper>
              <CallToActionLink.Text shouldUnderlineOnHoverFocus>
                {linkText}
                <CallToActionLink.Chevron
                  className={ctaStyles.chevronSpacing}
                />
              </CallToActionLink.Text>
            </CallToActionLink.ButtonLikeWrapper>
          </CallToActionLink>
        </div>
      </div>
    </section>
  );
};

export default Uploader;
