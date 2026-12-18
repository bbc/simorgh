import clsx from 'clsx';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import Spinner from '#app/components/Spinner';
import VisuallyHiddenText from '#app/components/VisuallyHiddenText';
import Button from '../Button';
import { useComments } from '../context';
import { getPostErrorMessage } from '../helpers';
import Notice from '../Notice';
import { PostResult } from '../types';
import styles from './index.module.scss';

const STATUS_RESET_DELAY_MS = 200;

type SubmissionStatus =
  | { type: 'idle' }
  | { type: 'posting' }
  | { type: 'success'; message: string }
  | { type: 'error'; message: string };

const IDLE_STATUS: SubmissionStatus = { type: 'idle' };

export type PostedDetails = {
  result: PostResult;
  text: string;
};

type CommentBoxProps = {
  commentId?: string;
  replyId?: string;
  label?: string;
  autoFocus?: boolean;
  onPosted?: (details: PostedDetails) => void;
  onCancel?: () => void;
};

const fitHeightToContent = (textarea: HTMLTextAreaElement) => {
  const { style } = textarea;
  style.height = 'auto';

  const { scrollHeight, offsetHeight, clientHeight } = textarea;

  if (scrollHeight > 0) {
    style.height = `${scrollHeight + offsetHeight - clientHeight}px`;
  }
};

const CommentBox = ({
  commentId,
  replyId,
  label,
  autoFocus = false,
  onPosted,
  onCancel,
}: CommentBoxProps) => {
  const { service, forum, translations } = useComments();
  const [text, setText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus>(IDLE_STATUS);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const placeholder = commentId
    ? translations.replyPlaceholder
    : translations.commentPlaceholder;
  const remainingCharacters = forum.commentTextLimit - text.length;
  const isPosting = status.type === 'posting';
  const hasPostableText = remainingCharacters >= 0 && text.trim().length > 0;

  useEffect(() => {
    if (textareaRef.current) fitHeightToContent(textareaRef.current);
  }, [text, isFocused]);

  useEffect(() => {
    if (autoFocus) textareaRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => () => clearTimeout(resetTimerRef.current), []);

  const handleChange = ({ target }: ChangeEvent<HTMLTextAreaElement>) => {
    setText(target.value);
    setStatus(IDLE_STATUS);
  };

  const handleFocus = () => {
    clearTimeout(resetTimerRef.current);
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    resetTimerRef.current = setTimeout(
      () =>
        setStatus(current =>
          current.type === 'posting' ? current : IDLE_STATUS,
        ),
      STATUS_RESET_DELAY_MS,
    );
  };

  const handlePost = async () => {
    const postText = text.trim();
    clearTimeout(resetTimerRef.current);
    setStatus({ type: 'posting' });

    try {
      const result = commentId
        ? await service.postReply({ text: postText, commentId, replyId })
        : await service.postComment({
            text: postText,
            createForum: forum.createForum,
          });

      setText('');
      setStatus({
        type: 'success',
        message: forum.isPreModerated
          ? translations.commentSuccessPreModerated
          : translations.commentSuccess,
      });
      textareaRef.current?.focus();
      onPosted?.({ result, text: postText });
    } catch (error) {
      setStatus({
        type: 'error',
        message: getPostErrorMessage(error, translations),
      });
    }
  };

  const handleCancel = () => {
    setText('');
    setStatus(IDLE_STATUS);
    onCancel?.();
  };

  return (
    <div className={styles.container}>
      <textarea
        ref={textareaRef}
        className={styles.textarea}
        aria-label={label ?? placeholder}
        placeholder={placeholder}
        rows={isFocused || text ? 2 : 1}
        value={text}
        readOnly={isPosting}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
      {text && (
        <div className={styles.actions}>
          <Button
            emphasis="high"
            aria-label={translations.postLabel}
            aria-disabled={isPosting || undefined}
            disabled={!hasPostableText}
            endIcon={isPosting ? <Spinner /> : undefined}
            onClick={isPosting ? undefined : handlePost}
          >
            {translations.post}
          </Button>
          <Button
            id="cancel-comment"
            aria-label={translations.cancelLabel}
            onClick={handleCancel}
          >
            {translations.cancel}
          </Button>
          <span
            className={clsx(
              styles.counter,
              remainingCharacters < 0 && styles.overLimit,
            )}
            aria-hidden="true"
          >
            {remainingCharacters}/{forum.commentTextLimit}
          </span>
        </div>
      )}
      <VisuallyHiddenText aria-live="polite">
        {remainingCharacters < 0 ? translations.charLimitReached : ''}
      </VisuallyHiddenText>
      <div aria-live="assertive">
        {status.type === 'success' && (
          <Notice variant="success" title={status.message} />
        )}
        {status.type === 'error' && (
          <Notice variant="error" title={status.message} />
        )}
      </div>
    </div>
  );
};

export default CommentBox;
