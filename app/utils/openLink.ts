import { Linking, Alert } from 'react-native';

const openLinkInBrowser = async (url: string) => {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Error', `Don't know how to open this URL: ${url}`);
    }
  } catch (error) {
    Alert.alert('Error', `An error occurred: ${error.message}`);
  }
};

export default openLinkInBrowser;
