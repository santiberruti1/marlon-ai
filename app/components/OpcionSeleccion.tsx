import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';

import { typography, colors } from '../utils/theme';

type Props = {
  texto: string;
  onPress: () => void;
  seleccionado?: boolean;
};

const OpcionSeleccion: React.FC<Props> = ({ texto, onPress, seleccionado = false }) => {
  return (
    <TouchableOpacity onPress={() => onPress()} disabled={seleccionado}>
      <View style={[styles.container, seleccionado && styles.seleccionado]}>
        <Text style={styles.texto}>{texto}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center', // Centra el texto dentro del contenedor
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'gray',
    backgroundColor: 'white', // Asegura que el fondo sea consistente para la sombra
  },
  texto: {
    fontFamily: typography.primaryMedium,
    color: 'black',
    fontSize: 16,
  },
  seleccionado: {
    borderColor: '#2aed11',
    shadowColor: '#2aed11',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5, // Para Android
  },
});

export default OpcionSeleccion;
