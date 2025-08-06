import { checkMessageLimits } from '../../../utils/quota';
import { Modos } from '../../../types/general';

export const checkLimits = async (modo?: Modos): Promise<boolean> => {
  const limits = await checkMessageLimits(modo);
  return limits.allowed;
};
