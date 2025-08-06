// src/slices/appSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import { resetStateAction } from './globalActions';
import { AppSlice } from '@/app/types/state';
import { Modos, Paises, RangosEdades } from '@/app/types/general';

const initialState: AppSlice = {
  pais: undefined,
  edad: undefined,
  modo: Modos.Seductor,
  suscripcionActiva: false,
  editorMode: false,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setPais: (state, action: PayloadAction<Paises>) => {
      state.pais = action.payload;
    },
    setEdad: (state, action: PayloadAction<RangosEdades>) => {
      state.edad = action.payload;
    },
    setModo: (state, action: PayloadAction<Modos>) => {
      state.modo = action.payload;
    },
    setSuscripcionActiva: (state, action: PayloadAction<boolean>) => {
      state.suscripcionActiva = action.payload;
    },
    setEditorMode: (state, action: PayloadAction<boolean>) => {
      state.editorMode = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(resetStateAction().type, () => initialState);
  },
});

export const { setPais, setEdad, setModo, setSuscripcionActiva, setEditorMode } =
  appSlice.actions;
export default appSlice.reducer;
