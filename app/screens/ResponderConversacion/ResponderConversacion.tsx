import React, { useState } from 'react';

import MainComponent from '@/app/components/MainComponent';
import { AppNavigatorProp } from '@/app/types/navigation';
import { useSelector } from 'react-redux';
import { AppState } from '@/app/types/state';
import { useGetRespuesta, useGetTranscripcion } from '@/app/hooks/useApi';
import { MODO_DEFAULT } from '@/app/utils/quota';
import i18n from '@/app/i18n';
import { getBackendMode } from '@/app/utils/modeMapping';

type Props = {
  navigation: AppNavigatorProp;
};

const ResponderConversacion: React.FC<Props> = ({ navigation }) => {
  const [image, setImage] = useState<string>();
  const [contadorRespuestas, setContadorRespuestas] = useState(0);
  const { pais, edad, modo } = useSelector((state: AppState) => state.app);
  const { data: transcripcion, isLoading: isLoadingTranscripcion } = useGetTranscripcion(
    image || '',
    pais,
    modo,
    modo != MODO_DEFAULT
  );
  const { data: respuesta, isLoading: isLoadingRespuesta } = useGetRespuesta(
    transcripcion,
    modo,
    pais,
    edad,
    contadorRespuestas
  );

  return (
    <MainComponent
      navigation={navigation}
      contadorRespuestas={contadorRespuestas}
      setContadorRespuestas={(value) => setContadorRespuestas(value)}
      transcripcion={transcripcion}
      respuesta={respuesta}
      isLoading={isLoadingTranscripcion || isLoadingRespuesta}
      setImage={(value) => setImage(value)}
      textoPlaceholder={i18n.t('placeholders.conversation')}
    />
  );
};

export default ResponderConversacion;
