import styled from '@emotion/styled';

import InlineLink from '#app/components/InlineLink';
import Paragraph from '#app/components/Paragraph';
import { REITH_SANS } from '#app/components/ThemeProvider/fontFamilies';
import Grid, { GelPageGrid } from '#components/Grid';
import idSanitiser from '#lib/utilities/idSanitiser';
import styles from './index.module.scss';

const StatusCode = styled.span`
  ${({ theme: { fontSizes } }) => fontSizes.paragon};
  color: ${props => props.theme.palette.POSTBOX};
  display: block;
  font-family: ${REITH_SANS};
  font-weight: 600;
  padding: 2.5rem 0 0.5rem 0;
`;

const Heading = styled.h1`
  ${({ theme: { fontSizes } }) => fontSizes.canon};
  ${({ theme: { fontVariants } }) => fontVariants.serifMedium};
  color: ${props => props.theme.palette.SHADOW};
  margin-top: 0;
`;

const StyledGelPageGrid = styled(GelPageGrid)`
  padding-bottom: 4rem;
`;

const ErrorMain = ({
  statusCode,
  title,
  message,
  solutions,
  callToActionFirst = null,
  callToActionLinkText,
  callToActionLinkUrl,
  callToActionLast = null,
}) => (
  <StyledGelPageGrid
    as="main"
    role="main"
    columns={{
      group0: 6,
      group1: 6,
      group2: 6,
      group3: 6,
      group4: 8,
      group5: 20,
    }}
    enableGelGutters
  >
    <Grid
      item
      startOffset={{
        group0: 1,
        group1: 1,
        group2: 1,
        group3: 1,
        group4: 2,
        group5: 5,
      }}
      columns={{
        group0: 6,
        group1: 6,
        group2: 6,
        group3: 6,
        group4: 6,
        group5: 12,
      }}
      margins={{ group0: true, group1: true, group2: true, group3: true }}
    >
      <StatusCode data-e2e="status-code">{statusCode}</StatusCode>
      <Heading id="content" tabIndex="-1">
        {title}
      </Heading>
      <Paragraph legacy className={styles.paragraph}>
        {message}
      </Paragraph>
      <ul>
        {solutions.map(text => (
          <Paragraph
            legacy
            className={styles.paragraph}
            as="li"
            key={idSanitiser(text)}
          >
            {text}
          </Paragraph>
        ))}
      </ul>
      <Paragraph legacy className={styles.paragraph}>
        {callToActionFirst}
        <InlineLink to={callToActionLinkUrl} text={callToActionLinkText} />
        {callToActionLast}
      </Paragraph>
    </Grid>
  </StyledGelPageGrid>
);

export default ErrorMain;
