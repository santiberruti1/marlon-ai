import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Fontisto from '@expo/vector-icons/Fontisto';
import Entypo from '@expo/vector-icons/Entypo';

import { typography, colors } from '../utils/theme';
import { Iconos } from '../types/general';
import { useSuperwallPaywall } from '../hooks/useSuperwallPaywall';

type Props = {
  texto: string;
  subTexto: string;
  onPress: () => void;
  icono: Iconos;
  disabled?: boolean;
};

const BotonInicio: React.FC<Props> = ({ texto, subTexto, onPress, icono, disabled = false }) => {
  const { showPaywall } = useSuperwallPaywall();

  const handlePress = async () => {
    if (!disabled) {
      onPress();
    } else {
      console.log('🚀 BotonInicio: Showing paywall for blocked feature');
      try {
        await showPaywall('campaign_trigger'); // Use default Superwall placement
        console.log('✅ BotonInicio: Paywall triggered successfully');
      } catch (error) {
        console.error('❌ BotonInicio: Failed to show paywall:', error);
      }
    }
  };

  return (
    <TouchableOpacity style={[styles.container, disabled && { opacity: 0.7 }]} onPress={handlePress}>
      <View style={styles.iconContainer}>
        {icono === Iconos.ResponderChat && (
          <MaterialCommunityIcons name="chat-question-outline" size={60} color="white" />
        )}

        {icono === Iconos.Instagram && <Entypo name="instagram" size={48} color="white" />}

        {icono === Iconos.Chat && <Fontisto name={icono} size={48} color="white" />}
      </View>

      <View style={styles.info}>
        <Text style={styles.titulo}>{texto}</Text>
        <Text style={styles.descripcion}>{subTexto}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    minHeight: 130,
    backgroundColor: '#f0513c',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  titulo: {
    fontFamily: typography.primaryBold,
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  descripcion: {
    color: 'white',
    fontFamily: typography.secondaryRegular,
  },
  info: {
    flex: 3,
    gap: 8,
  },
});

export default BotonInicio;
