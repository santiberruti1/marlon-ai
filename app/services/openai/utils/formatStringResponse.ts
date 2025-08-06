import { InputMessage } from '../../../types/openAI';

export const formatStringResponses = (responses: string[][]): InputMessage[][] => {
  return responses.map((conversation) =>
    conversation.map((message) => ({
      role: 'sender' as const,
      content: message,
    }))
  );
};
