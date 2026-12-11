import { getClassName } from "../../utilities";
import { MessageTypes } from "./MessageTypes";

const DEFAULT_CLASS_NAME = "af-form__message";

export type FieldErrorProps = {
  /**
   * Message to display. Nothing is rendered when empty.
   * @default null
   */
  message?: string | null;
  /**
   * Type of the message, used to determine its style.
   * @default MessageTypes.error
   */
  messageType?: MessageTypes;
  /**
   * Id of the message element, to be referenced by `aria-describedby` on the input.
   */
  errorId?: string;
};

export const FieldError = ({
  message = null,
  messageType = MessageTypes.error,
  errorId = undefined,
}: FieldErrorProps) => {
  const className = getClassName({
    baseClassName: DEFAULT_CLASS_NAME,
    modifiers: [messageType],
  });

  return (
    message && (
      <small className={className}>
        <span
          className="glyphicon glyphicon-exclamation-sign"
          aria-hidden="true"
        />
        <span
          id={errorId}
          role="alert"
          className={`af-form__${messageType}-text`}
        >
          {message}
        </span>
      </small>
    )
  );
};
