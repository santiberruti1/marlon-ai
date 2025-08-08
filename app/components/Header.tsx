import React from 'react';
import { Text, StyleSheet, View } from 'react-native';
import i18n from '@/app/i18n';

import { AppNavigatorProp } from '../types/navigation';
import BotonVolver from './BotonVolver';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  navigation?: AppNavigatorProp;
  volver?: boolean;
  logo?: boolean;
  spaced?: boolean;
  children?: React.ReactNode;
};

const Header: React.FC<Props> = ({ navigation, volver = false, logo = false, children }) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { top: insets.top }]}>
      <View style={styles.left}>{volver && navigation && <BotonVolver onPress={() => navigation.goBack()} />}</View>
      <View style={styles.center}>
        {logo && (
          <View style={styles.logoContainer}>
            <Text style={styles.logo}>{i18n.t('common.appName')}</Text>
          </View>
        )}
      </View>
      <View style={styles.right}>{!!children && children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    maxHeight: 60,
    position: 'absolute',
    zIndex: 1000,
    flexDirection: 'row',
    alignItems: 'center',
  },
  left: {
    flex: 1,
    alignItems: 'flex-start',
  },
  center: {
    flex: 2,
    alignItems: 'center',
  },
  right: {
    flex: 1,
    alignItems: 'flex-end',
    paddingRight: 16,
  },
  logo: {
    fontWeight: 800,
    fontSize: 24,
    fontStyle: 'italic',
    // shadowColor: "#000",
    // shadowOffset: {
    //   width: 0,
    //   height: 4,
    // },
    // shadowOpacity: 0.4,
    // shadowRadius: 3.84,
  },
  logoContainer: {
    backgroundColor: '#FAFBFF',
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 16,
    // borderWidth: 1,
    // borderColor: 'black',
  },
});

export default Header;
