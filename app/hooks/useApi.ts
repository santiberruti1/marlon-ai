import { useQuery } from '@tanstack/react-query';

import {
  getContestarStory,
  getDescripcionStory,
  getIniciarConversacion,
  getRespuestaChat,
  getTranscripcionChat,
  getOnboardingResults,
} from '../services/openai';
import { InputMessage } from '../types/openAI';
import { Modos, Paises, RangosEdades } from '../types/general';
import { OnboardingResponse } from '../types/onboarding';

export const useGetRespuesta = (
  mensajes: InputMessage[],
  modo: Modos,
  pais: Paises,
  edad: RangosEdades,
  index: number
) => {
  return useQuery({
    queryKey: ['getRespuesta', mensajes, index],
    queryFn: () => getRespuestaChat(mensajes, modo, pais, edad, index),
    gcTime: 0,
    staleTime: 0,
  });
};

export const useGetTranscripcion = (base64: string, pais: Paises, modo: Modos, modoAllowed: boolean) => {
  return useQuery({
    queryKey: ['getRespuesta', base64, pais, modoAllowed],
    queryFn: () => getTranscripcionChat(base64, pais, modo),
    gcTime: 5 * 60 * 1000, // 5 minutos
    staleTime: 5 * 60 * 1000, // 5 minutos
    retry: 1,
  });
};

export const useGetContestarStory = (desripcion: string, pais: Paises, edad: RangosEdades, index: number) => {
  return useQuery({
    queryKey: ['getContestarStory', desripcion, index],
    queryFn: () => getContestarStory(desripcion, pais, edad, index),
    gcTime: 0,
    staleTime: 0,
  });
};

export const useGetDescripcionStory = (base64: string, pais: Paises) => {
  return useQuery({
    queryKey: ['getDescripcionStory', base64, pais],
    queryFn: () => getDescripcionStory(base64, pais),
    gcTime: 0,
    staleTime: 0,
  });
};

export const useGetIniciarConversacion = (modo: Modos, pais: Paises, edad: RangosEdades, index: number) => {
  return useQuery({
    queryKey: ['getIniciarConversacion', index],
    queryFn: () => getIniciarConversacion(modo, pais, edad, index),
    gcTime: 0,
    staleTime: 0,
  });
};

export const useGetLoadingData = (onboardingResponses: OnboardingResponse[]) => {
  return useQuery({
    queryKey: ['getLoadingData', onboardingResponses],
    queryFn: () => getOnboardingResults(onboardingResponses),
    gcTime: 5 * 60 * 1000, // 5 minutos
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
};
