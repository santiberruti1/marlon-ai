import { Modos, Paises, RangosEdades } from '../../types/general';
import { InputMessage } from '../../types/openAI';
import { OFFLINE_MODE, getOfflineResponse, makeApiRequest, checkLimits, formatStringResponses } from './utils';
import { getBackendMode } from '../../utils/modeMapping';

export const getIniciarConversacion = async (
  modo: Modos,
  pais: Paises,
  edad: RangosEdades,
  index: number
): Promise<InputMessage[][]> => {
  console.log('getIniciarConversacion');
  if (!(await checkLimits())) return [];

  if (OFFLINE_MODE) {
    const mockConversations = [
      [
        { content: `Hola, de casualidad cumples el 10 de octubre?`, role: 'sender' as const },
        { content: `mmm no, por?`, role: 'receiver' as const },
        { content: `Porque eres un 10/10`, role: 'sender' as const },
      ],
      [
        { content: `Hola, como estas ${index}`, role: 'sender' as const },
        { content: `que contas?`, role: 'sender' as const },
      ],
    ];
    return getOfflineResponse(mockConversations);
  }

  try {
    const mensajes = await makeApiRequest<string[][]>('iniciarConversacion', {
      modo: getBackendMode(modo),
      edad,
      pais,
    });

    return formatStringResponses(mensajes);
  } catch (error) {
    console.error('Error starting conversation:', error);
    return [];
  }
};
