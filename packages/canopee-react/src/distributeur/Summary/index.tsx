import type { ReactNode } from "react";
import { Message, type MessageProps } from "../Messages/Message";
import { generateId } from "../utilities/helpers/generateId";

export type SummaryProps = Omit<MessageProps, "title"> & {
  /**
   * Title of the summary message.
   * @default "Invalid form"
   */
  title?: string;
  /**
   * Messages listed in the summary. Nothing is rendered if all messages are empty.
   * @default []
   */
  messages?: ReactNode[];
  /**
   * Displays the summary.
   * @default true
   */
  isVisible?: boolean;
};

export const Summary = ({
  messages = [],
  isVisible = true,
  title = "Invalid form",
  variant = "error",
  ...args
}: SummaryProps) => {
  const messagesNotBlank = messages.filter((message) => Boolean(message));
  if (!messages || !isVisible || messagesNotBlank.length === 0) {
    return null;
  }

  return (
    <Message title={title} variant={variant} {...args}>
      <ul className="af-summary__message-list">
        {messages.map((message) => (
          <li
            className="af-summary__message-item"
            key={`message_${generateId({ message })}`}
          >
            {message}
          </li>
        ))}
      </ul>
    </Message>
  );
};
