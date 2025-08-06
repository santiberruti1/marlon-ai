import * as React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import InicioScreen from '../screens/Inicio/InicioScreen';
import ResponderConversacion from '../screens/ResponderConversacion';
import IniciarConversacion from '../screens/IniciarConversacion';
import CargarConfiguracion from './CargarConfiguracion';
import Configuracion from '../screens/Configuracion';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store/rootReducer';
import ContestarStory from '../screens/ContestarStory';

const Stack = createNativeStackNavigator();

const AppNavigation = () => {
  return (
    <CargarConfiguracion>
      <Stack.Navigator
        initialRouteName="Inicio"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Inicio" component={InicioScreen} />
        <Stack.Screen name="ResponderConversacion" component={ResponderConversacion} />
        <Stack.Screen name="ContestarStory" component={ContestarStory} />
        <Stack.Screen name="IniciarConversacion" component={IniciarConversacion} />
        <Stack.Screen name="Configuracion" component={Configuracion} />
      </Stack.Navigator>
    </CargarConfiguracion>
  );
};

export default AppNavigation;
