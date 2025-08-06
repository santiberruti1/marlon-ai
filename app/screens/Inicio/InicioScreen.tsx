import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, TextInput, Modal } from 'react-native';
import Octicons from '@expo/vector-icons/Octicons';
import analytics from '@react-native-firebase/analytics';
import Purchases from 'react-native-purchases';
import { Linking } from 'react-native';
import * as Clipboard from 'expo-clipboard';

import { AppNavigatorProp } from '../../types/navigation';
import SpacedContainer from '@/app/components/SpacedContainer';
import BotonInicio from '@/app/components/BotonInicio';
import { spaces, typography } from '@/app/utils/theme';
import Header from '@/app/components/Header';
import { Iconos } from '@/app/types/general';
import { useDispatch, useSelector } from 'react-redux';
import { AppState } from '@/app/types/state';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import i18n from '@/app/i18n';
import { clearAsyncStorage } from '@/app/utils/asyncStorage';
import RedeemCodeModal from '@/app/components/RedeemCodeModal';
import { useSuperwallPaywall } from '@/app/hooks/useSuperwallPaywall';

import { setSuscripcionActiva, setEditorMode } from '@/app/redux/slices/appSlice';

const OFFLINE_MODE = process.env.EXPO_PUBLIC_OFFLINE_MODE;

type Props = {
  navigation: AppNavigatorProp;
};

const InicioScreen: React.FC<Props> = ({ navigation }) => {
  const [redeemVisible, setRedeemVisible] = useState(false);
  const [hasShownInitialPaywall, setHasShownInitialPaywall] = useState(false);
  const { suscripcionActiva } = useSelector((state: AppState) => state.app);
  const insets = useSafeAreaInsets();
  const { showPaywall } = useSuperwallPaywall();

  const dispatch = useDispatch();

  // Show paywall automatically for non-subscribers when screen loads
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const showInitialPaywall = async () => {
      // Only show if user is not subscribed and we haven't shown it yet this session
      if (!suscripcionActiva && !hasShownInitialPaywall) {
        // Small delay to ensure screen is fully loaded
        timeoutId = setTimeout(async () => {
          console.log('🚀 InicioScreen: Showing initial paywall for non-subscriber');
          try {
            setHasShownInitialPaywall(true); // Set this before the call to prevent duplicates
            await showPaywall('campaign_trigger'); // Use same placement as blocked features
            console.log('✅ InicioScreen: Initial paywall triggered successfully');
          } catch (error) {
            console.error('❌ InicioScreen: Failed to show initial paywall:', error);
            setHasShownInitialPaywall(false); // Reset on error so we can retry
          }
        }, 1500); // 1.5 second delay to let the screen settle
      }
    };

    showInitialPaywall();
    
    // Cleanup timeout on unmount
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [suscripcionActiva, hasShownInitialPaywall]); // Removed showPaywall from deps to prevent re-runs

  const restaurarCompra = async () => {
    try {
      const restore = await Purchases.restorePurchases();
      console.log(restore);
      // ... check restored purchaserInfo to see if entitlement is now active
      if (typeof restore.entitlements.active['pro'] !== 'undefined') {
        console.log('Restaurar compra');
        dispatch(setSuscripcionActiva(true));
        await analytics().logEvent('restaurarCompra');
      }
    } catch (e) {}
  };

  const sendEmail = (toEmail: string, subject = '', body = '') => {
    const emailUrl = `mailto:${toEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    Linking.openURL(emailUrl).catch((err) => console.error('Error opening email app:', err));
  };

  const copySupportEmailToClipboard = async () => {
    await Clipboard.setStringAsync('chamuyoai@gmail.com'); // Copy the message
    Alert.alert(i18n.t('common.copySupportEmail')); // Show feedback
  };

  return (
    <>
      <Header navigation={navigation} logo>
        <TouchableOpacity onPress={() => navigation.navigate('Configuracion')}>
          <Octicons name="gear" size={24} color="black" />
        </TouchableOpacity>
      </Header>
      <SpacedContainer spaced header>
        <View style={{ justifyContent: 'space-between', height: '100%' }}>
          <View>
            <View style={styles.subContainers}>
              <BotonInicio
                onPress={() => navigation.navigate('ResponderConversacion')}
                texto={i18n.t('home.respondConversation')}
                subTexto={i18n.t('home.respondConversationDesc')}
                icono={Iconos.ResponderChat}
              />
            </View>

            <View style={styles.subContainers}>
              <BotonInicio
                onPress={() => navigation.navigate('ContestarStory')}
                texto={i18n.t('home.respondStory')}
                subTexto={i18n.t('home.respondStoryDesc')}
                icono={Iconos.Instagram}
                disabled={!suscripcionActiva}
              />
            </View>

            <View style={styles.subContainers}>
              <BotonInicio
                onPress={() => navigation.navigate('IniciarConversacion')}
                texto={i18n.t('home.startConversation')}
                subTexto={i18n.t('home.startConversationDesc')}
                icono={Iconos.Chat}
                disabled={!suscripcionActiva}
              />
            </View>
          </View>
        </View>
      </SpacedContainer>

      <RedeemCodeModal visible={redeemVisible} onClose={() => setRedeemVisible(false)} />

      <View style={[styles.bottomContainer, { bottom: insets.bottom }]}>
        <TouchableOpacity onPress={copySupportEmailToClipboard} style={styles.bottomButton}>
          <Text style={styles.legalText}>{i18n.t('common.support')}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={restaurarCompra} style={styles.bottomButton}>
          <Text style={styles.legalText}>{i18n.t('common.restore')}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setRedeemVisible(true)} style={styles.bottomButton}>
          <Text style={styles.legalText}>{i18n.t('common.redeem')}</Text>
        </TouchableOpacity>

        {OFFLINE_MODE && (
          <TouchableOpacity onPress={clearAsyncStorage} style={styles.bottomButton}>
            <Text style={styles.legalText}>Clear Storage</Text>
          </TouchableOpacity>
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  subContainers: {
    paddingVertical: spaces.basePadding,
  },
  legalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  bottomContainer: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
  },
  bottomButton: {
    flex: 1,
    alignItems: 'center',
  },
  legalText: {
    color: 'black',
    fontSize: 13,
    textAlign: 'center',
    fontFamily: typography.primaryMedium,
  },
});

export default InicioScreen;
