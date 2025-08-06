import { Paises } from '@/app/types/general';
import { OFFLINE_MODE, getOfflineResponse, makeApiRequest, checkLimits } from './utils';

export const getDescripcionStory = async (base64Image: string, pais: Paises): Promise<string> => {
  if (!base64Image) return '';
  if (!(await checkLimits())) return '';

  if (OFFLINE_MODE) {
    return getOfflineResponse('Una imagen de una chica jugando con un perro');
  }

  try {
    return await makeApiRequest<string>('obtenerDescripcionDeImagen', {
      base64: base64Image,
      pais,
    });
  } catch (error) {
    console.error('Error getting image description:', error);
    return '';
  }
};
