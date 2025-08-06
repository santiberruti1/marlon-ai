import { Modos, Paises } from '../../types/general';
import { InputMessage } from '../../types/openAI';
import { OFFLINE_MODE, getOfflineResponse, makeApiRequest, checkLimits } from './utils';

export const getTranscripcionChat = async (base64Image: string, pais: Paises, modo: Modos): Promise<InputMessage[]> => {
  if (!base64Image || !modo) return [];
  if (!(await checkLimits(modo))) return [];

  if (OFFLINE_MODE) {
    const mockTranscription = [
      { role: 'sender' as const, content: 'como andas?' },
      { role: 'receiver' as const, content: 'todo bien tranqui, vos?' },
      { role: 'sender' as const, content: 'tque andas haciendo?' },
      { role: 'receiver' as const, content: 'nada, aburrida estudiando' },
      { role: 'sender' as const, content: 'te rescato un rato, si quieres' },
      { role: 'receiver' as const, content: 'jajaja' },
      {
        role: 'sender' as const,
        content: 'cuando te ríes, el mundo se ve más radiante, como un atardecer en la playa',
      },
      { role: 'receiver' as const, content: '???' },
      {
        role: 'sender' as const,
        content: 'jajaja, me puse medio poeta, perdón. Qué estás estudiando?',
      },
      { role: 'receiver' as const, content: 'arquitectura' },
    ];
    return getOfflineResponse(mockTranscription);
  }

  try {
    return await makeApiRequest<InputMessage[]>('transcribirMensajesDeChat', {
      base64: base64Image,
      pais,
    });
  } catch (error) {
    console.error('Error getting transcription:', error);
    return [];
  }
};
