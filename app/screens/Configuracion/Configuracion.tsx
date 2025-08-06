import React, { useEffect, useState } from 'react';
import { Text, StyleSheet, View, TouchableOpacity } from 'react-native';
import analytics from '@react-native-firebase/analytics';

import { AppNavigatorProp } from '../../types/navigation';
import SpacedContainer from '@/app/components/SpacedContainer';
import { Paises, RangosEdades } from '@/app/types/general';
import OpcionSeleccion from '@/app/components/OpcionSeleccion';
import { useDispatch, useSelector } from 'react-redux';
import { AppState } from '@/app/types/state';
import { setEdad, setPais } from '@/app/redux/slices/appSlice';
import { keys, storeData } from '@/app/utils/asyncStorage';
import Header from '@/app/components/Header';
import { typography } from '@/app/utils/theme';
import i18n, { changeLanguage, languages } from '@/app/i18n';

type Props = {
  navigation?: AppNavigatorProp;
};

const languagesOptions = [
  { code: languages.ingles, name: 'English' },
  { code: languages.español, name: 'Español' },
  // Add more languages as needed
];

// Add this mapping between countries and languages
const countryToLanguage: Record<Paises, string> = {
  [Paises.Argentina]: languages.español,
  [Paises.Bolivia]: languages.español,
  [Paises.Chile]: languages.español,
  [Paises.Colombia]: languages.español,
  [Paises.CostaRica]: languages.español,
  [Paises.Cuba]: languages.español,
  [Paises.Ecuador]: languages.español,
  [Paises.ElSalvador]: languages.español,
  [Paises.España]: languages.español,
  [Paises.Guatemala]: languages.español,
  [Paises.Honduras]: languages.español,
  [Paises.Mexico]: languages.español,
  [Paises.Nicaragua]: languages.español,
  [Paises.Panama]: languages.español,
  [Paises.Paraguay]: languages.español,
  [Paises.Peru]: languages.español,
  [Paises.RepublicaDominicana]: languages.español,
  [Paises.Uruguay]: languages.español,
  [Paises.Venezuela]: languages.español,
  [Paises.EstadosUnidos]: languages.ingles,
  [Paises.Canada]: languages.ingles,
  [Paises.Australia]: languages.ingles,
  [Paises.Inglaterra]: languages.ingles,
  [Paises.NuevaZelanda]: languages.ingles,
};

const Configuracion: React.FC<Props> = ({ navigation }) => {
  const { pais, edad } = useSelector((state: AppState) => state.app);
  const [currentLanguage, setCurrentLanguage] = useState(i18n.locale);

  const dispatch = useDispatch();

  const seleccionarPais = async (nombrePais: Paises) => {
    dispatch(setPais(nombrePais));
    storeData(keys.pais, nombrePais);

    // Automatically change language based on country
    const languageForCountry = countryToLanguage[nombrePais];
    if (languageForCountry && languageForCountry !== currentLanguage) {
      await changeLanguage(languageForCountry);
      setCurrentLanguage(languageForCountry);
    }

    await analytics().logEvent('pais', {
      nombrePais,
    });
  };

  const seleccionarEdad = async (rangoEdad: RangosEdades) => {
    console.log('rangoEdad: ', rangoEdad);
    dispatch(setEdad(rangoEdad));
    storeData(keys.edad, rangoEdad);
    try {
      const result = await analytics().logEvent('edad', {
        rangoEdad,
      });
      console.log('result: ', result);
    } catch (error) {
      console.log(error);
    }
  };

  const selectLanguage = async (languageCode: string) => {
    await changeLanguage(languageCode);
    setCurrentLanguage(languageCode);
    await analytics().logEvent('language_change', {
      language: languageCode,
    });
  };

  return (
    <>
      <Header navigation={navigation} volver={!!navigation} />
      <SpacedContainer spaced header>
        <View style={styles.subContainer}>
          <Text style={styles.tituloSecciones}>{i18n.t('config.country')}</Text>

          <View style={styles.contenedorOpciones}>
            {Object.values(Paises).map((nombrePais, index) => (
              <OpcionSeleccion
                key={index}
                texto={nombrePais}
                onPress={() => seleccionarPais(nombrePais)}
                seleccionado={pais == nombrePais}
              />
            ))}
          </View>
        </View>

        <View style={styles.subContainer}>
          <Text style={styles.tituloSecciones}>{i18n.t('config.age')}</Text>

          <View style={styles.contenedorOpciones}>
            {Object.values(RangosEdades).map((rangoEdad, index) => (
              <OpcionSeleccion
                key={index}
                texto={rangoEdad}
                onPress={() => seleccionarEdad(rangoEdad)}
                seleccionado={edad == rangoEdad}
              />
            ))}
          </View>
        </View>

        <View style={styles.subContainer}>
          <Text style={styles.tituloSecciones}>Language / Idioma</Text>

          <View style={styles.contenedorOpciones}>
            {languagesOptions.map((languageOption, index) => (
              <OpcionSeleccion
                key={index}
                texto={languageOption.name}
                onPress={() => selectLanguage(languageOption.code)}
                seleccionado={currentLanguage === languageOption.code}
              />
            ))}
          </View>
        </View>
      </SpacedContainer>
    </>
  );
};

const styles = StyleSheet.create({
  subContainer: { paddingBottom: 16 },
  contenedorOpciones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 16,
  },
  tituloSecciones: {
    fontSize: 20,
    fontWeight: 700,
    fontFamily: typography.primarySemiBold,
  },
});

export default Configuracion;
