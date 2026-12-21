/** Submission failure, announced immediately. */
export function FormFeedback({ message }: { message: string }) {
  return (
    <p role="alert" className="contact-form__feedback">
      {message}
    </p>
  );
}
