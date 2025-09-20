import { Modos } from '../types/general';

/**
 * Maps display modes to their corresponding backend modes.
 * Fake modes like 'Marlon' and 'W Rizz' map to the same backend value as 'Seductor'.
 */
export const MODE_MAPPING: Record<Modos, Modos> = {
  [Modos.Seductor]: Modos.Seductor,
  [Modos.Tranquilo]: Modos.Tranquilo,
  [Modos.Romantico]: Modos.Romantico,
  [Modos.Gracioso]: Modos.Gracioso,
  [Modos.Misterioso]: Modos.Misterioso,
  [Modos.Automatico]: Modos.Automatico,
  [Modos.Marlon]: Modos.Seductor, // Maps to Seductor backend
  [Modos.WRizz]: Modos.Seductor, // Maps to Seductor backend
  [Modos.Vardan]: Modos.Seductor, // Maps to Seductor backend
};

/**
 * Gets the backend mode value for API calls.
 * @param displayMode - The mode displayed to the user
 * @returns The actual mode value to send to the backend
 */
export const getBackendMode = (displayMode: Modos): Modos => {
  return MODE_MAPPING[displayMode] || displayMode;
};
