import { Paises, RangosEdades } from '../../types/general';
import { InputMessage } from '../../types/openAI';
import { OFFLINE_MODE, getOfflineResponse, makeApiRequest, checkLimits } from './utils';

export const getContestarStory = async (
  descripcion: string,
  pais: Paises,
  edad: RangosEdades,
  index: number
): Promise<InputMessage[][]> => {
  if (!descripcion) return [];
  if (!(await checkLimits())) return [];

  if (OFFLINE_MODE) {
    const mockStoryResponses = [
      [{ content: `Me encantaria poder estar ahi con vos ${index}`, role: 'sender' as const }],
      [{ content: `Linda ${index}`, role: 'sender' as const }],
    ];
    return getOfflineResponse(mockStoryResponses);
  }

  try {
    return await makeApiRequest<InputMessage[][]>('obtenerRespuestaStory', {
      descripcionHistoria: descripcion,
      edad,
      pais,
    });
  } catch (error) {
    console.error('Error getting story response:', error);
    return [];
  }
};
