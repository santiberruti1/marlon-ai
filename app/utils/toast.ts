import Toast from 'react-native-toast-message';

type ToastType = 'success' | 'error' | 'info';

export const showToast = (type: ToastType, text1: string, text2: string) => {
  Toast.show({
    type: type,
    text1: text1,
    text2: text2,
  });
};
