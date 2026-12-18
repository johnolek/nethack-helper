// The title of an Ask chat, which the box shows in its chat list and ask/server.ts saves with the chat

const TITLE_LENGTH = 60;

/** The question's first line, cut to fit the chat list */
export function chatTitle(question: string): string {
  const [firstLine] = question.trim().split("\n");
  return firstLine.length > TITLE_LENGTH ? `${firstLine.slice(0, TITLE_LENGTH - 1)}…` : firstLine;
}
