import { Linking, Alert } from 'react-native';
import i18n from '@/app/i18n';

const openLinkInBrowser = async (url: string) => {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert(i18n.t('common.error'), i18n.t('common.errorOpenUrl', { url }));
    }
  } catch (error: any) {
    Alert.alert(i18n.t('common.error'), i18n.t('common.errorOccurred', { message: error?.message ?? '' }));
  }
};

export default openLinkInBrowser;
