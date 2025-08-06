import React, { useEffect, useState } from 'react';

import MainComponent from '@/app/components/MainComponent';
import { AppNavigatorProp } from '@/app/types/navigation';
import { useSelector } from 'react-redux';
import { AppState } from '@/app/types/state';
import { useGetIniciarConversacion } from '@/app/hooks/useApi';

type Props = {
  navigation: AppNavigatorProp;
};

const IniciarConversacion: React.FC<Props> = ({ navigation }) => {
  const [contadorRespuestas, setContadorRespuestas] = useState(0);
  const { pais, edad, modo } = useSelector((state: AppState) => state.app);
  const { data: respuesta, isLoading: isLoadingRespuesta } = useGetIniciarConversacion(
    modo,
    pais,
    edad,
    contadorRespuestas
  );

  useEffect(() => {
    if (!respuesta || contadorRespuestas > 0) return;

    setContadorRespuestas(1);
  }, [respuesta]);

  return (
    <MainComponent
      navigation={navigation}
      contadorRespuestas={contadorRespuestas}
      setContadorRespuestas={(value) => setContadorRespuestas(value)}
      respuesta={respuesta}
      isLoading={isLoadingRespuesta}
      setImage={() => console.log('')}
      ready
    />
  );
};

export default IniciarConversacion;
