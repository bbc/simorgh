import { ButtonLink } from '../Button';
import { useComments } from '../context';
import styles from './index.module.scss';

type SignInPromptProps = {
  message?: string;
};

const SignInPrompt = ({ message }: SignInPromptProps) => {
  const { participation, translations } = useComments();
  const { signInUrl, registerUrl } = participation;

  return (
    <div className={styles.container}>
      <p className={styles.message}>{message ?? translations.signInPrompt}</p>
      <div className={styles.actions}>
        {signInUrl && (
          <ButtonLink emphasis="high" href={signInUrl}>
            {translations.signIn}
          </ButtonLink>
        )}
        {registerUrl && (
          <ButtonLink href={registerUrl}>{translations.register}</ButtonLink>
        )}
      </div>
    </div>
  );
};

export default SignInPrompt;
