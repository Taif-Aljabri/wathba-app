/** An error that carries an HTTP status and a user-facing (Arabic) message. */
class HttpError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

module.exports = { HttpError };
