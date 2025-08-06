import { Modos, Paises, RangosEdades } from './general';

export interface AppSlice {
  pais?: Paises;
  edad?: RangosEdades;
  modo: Modos;
  suscripcionActiva: boolean;
  editorMode: boolean;
}

export interface AppState {
  app: AppSlice;
}
