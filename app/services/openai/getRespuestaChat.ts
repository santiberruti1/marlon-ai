import { Modos, Paises, RangosEdades } from '../../types/general';
import { InputMessage } from '../../types/openAI';
import { OFFLINE_MODE, getOfflineResponse, makeApiRequest, checkLimits, formatStringResponses } from './utils';
import { getBackendMode } from '../../utils/modeMapping';

export const getRespuestaChat = async (
  mensajes: InputMessage[],
  modo: Modos,
  pais: Paises,
  edad: RangosEdades,
  index: number
): Promise<InputMessage[][]> => {
  if (!mensajes.length) return [];
  if (!(await checkLimits())) return [];

  if (OFFLINE_MODE) {
    const mockResponses = [
      [{ content: `De esas que le gustan a un tipo como yo`, role: 'sender' as const }],
      [
        { content: `Hola, como estas ${index}`, role: 'sender' as const },
        { content: `que contas?`, role: 'sender' as const },
      ],
    ];
    return getOfflineResponse(mockResponses);
  }

  try {
    const respuestas = await makeApiRequest<string[][]>('obtenerRespuestaMensajes', {
      conversacion: mensajes,
      modo: getBackendMode(modo),
      edad,
      pais,
    });

    return formatStringResponses(respuestas);
  } catch (error) {
    console.error('Error getting response:', error);
    return [];
  }
};
