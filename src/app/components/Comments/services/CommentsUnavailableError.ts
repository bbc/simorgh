class CommentsUnavailableError extends Error {
  constructor(message = 'Comments are unavailable') {
    super(message);
    this.name = 'CommentsUnavailableError';
  }
}

export default CommentsUnavailableError;
