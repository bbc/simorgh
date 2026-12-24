type CommentsServiceErrorOptions = {
  message?: string;
  statusCode?: number;
  errorCode?: string;
};

class CommentsServiceError extends Error {
  statusCode?: number;

  errorCode?: string;

  constructor({
    message = 'Comments request failed',
    statusCode,
    errorCode,
  }: CommentsServiceErrorOptions = {}) {
    super(message);
    this.name = 'CommentsServiceError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
  }
}

export default CommentsServiceError;
