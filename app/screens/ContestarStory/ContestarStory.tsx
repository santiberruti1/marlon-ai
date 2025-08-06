import React, { useState } from 'react';

import MainComponent from '@/app/components/MainComponent';
import { AppNavigatorProp } from '@/app/types/navigation';
import { useSelector } from 'react-redux';
import { AppState } from '@/app/types/state';
import { useGetContestarStory, useGetDescripcionStory } from '@/app/hooks/useApi';
import i18n from '@/app/i18n';

type Props = {
  navigation: AppNavigatorProp;
};

const ContestarStory: React.FC<Props> = ({ navigation }) => {
  const [image, setImage] = useState<string>();
  const [contadorRespuestas, setContadorRespuestas] = useState(0);
  const { pais, edad } = useSelector((state: AppState) => state.app);
  const { data: descripcion, isLoading: isLoadingTranscripcion } = useGetDescripcionStory(image || '', pais);
  const { data: respuesta, isLoading: isLoadingRespuesta } = useGetContestarStory(
    descripcion,
    pais,
    edad,
    contadorRespuestas
  );

  return (
    <MainComponent
      navigation={navigation}
      contadorRespuestas={contadorRespuestas}
      setContadorRespuestas={(value) => setContadorRespuestas(value)}
      transcripcion={descripcion}
      respuesta={respuesta}
      isLoading={isLoadingTranscripcion || isLoadingRespuesta}
      setImage={(value) => setImage(value)}
      textoPlaceholder={i18n.t('placeholders.story')}
      modos={false}
    />
  );
};

export default ContestarStory;
