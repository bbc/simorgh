import { useState } from 'react';
import { useComments } from '../../context';
import { getReactionErrorMessage } from '../../helpers';
import { Post, ReactionType } from '../../types';

type ReactionFeedback =
  | { type: 'signIn' }
  | { type: 'error'; title: string; message: string };

type UseReactionsParams = {
  post: Post;
  parentCommentId?: string;
};

const useReactions = ({ post, parentCommentId }: UseReactionsParams) => {
  const { service, translations, participation, announce } = useComments();
  const [reaction, setReaction] = useState<ReactionType | null>(null);
  const [pendingReaction, setPendingReaction] = useState<ReactionType | null>(
    null,
  );
  const [feedback, setFeedback] = useState<ReactionFeedback | null>(null);

  const likes = post.rating.positive + (reaction === 'like' ? 1 : 0);
  const dislikes = post.rating.negative + (reaction === 'dislike' ? 1 : 0);

  const react = async (reactionType: ReactionType) => {
    if (reaction || pendingReaction) return;

    if (participation.mode === 'signedOut') {
      setFeedback({ type: 'signIn' });
      return;
    }

    setFeedback(null);
    setPendingReaction(reactionType);

    try {
      await service.react({
        commentId: post.id,
        parentCommentId,
        reactionType,
      });

      setReaction(reactionType);
      announce(
        reactionType === 'like'
          ? translations.liked(likes + 1)
          : translations.disliked(dislikes + 1),
      );
    } catch (error) {
      setFeedback({
        type: 'error',
        ...getReactionErrorMessage(error, translations),
      });
    } finally {
      setPendingReaction(null);
    }
  };

  const dismissFeedback = () => setFeedback(null);

  return {
    likes,
    dislikes,
    reaction,
    pendingReaction,
    feedback,
    react,
    dismissFeedback,
  };
};

export default useReactions;
