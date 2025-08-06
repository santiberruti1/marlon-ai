import React, { useState, useEffect } from 'react';
import { Image, View, Platform, TouchableOpacity, Text, StyleSheet, Dimensions } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AntDesign from '@expo/vector-icons/AntDesign';
import Animated, { Easing, useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';
import { getContainImageDimensions } from '../utils/image';
import { ImageDimensions } from '../types/general';
import i18n from '@/app/i18n';

const { width } = Dimensions.get('window');

type Props = {
  setImage: (arg0: string) => Promise<void>;
  textoPlaceholder: string;
  showAnimation: boolean;
};

const SeleccionarFoto: React.FC<Props> = ({ setImage, textoPlaceholder, showAnimation }) => {
  const [imageUri, setImageUri] = useState<string>();
  const [imageDimensions, setImageDimensions] = useState<ImageDimensions>({ width: 0, height: 0 });
  const translation = useSharedValue(0);

  useEffect(() => {
    (async () => {
      if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          alert(i18n.t('selectPhoto.permissionNeeded'));
        } else {
          pickImage();
        }
      } else {
        pickImage();
      }
    })();
  }, []);

  useEffect(() => {
    if (showAnimation) {
      translation.value = withRepeat(
        withTiming(imageDimensions.width, { duration: 2000, easing: Easing.linear }),
        -1,
        true
      );
    } else {
      translation.value = 0;
    }
  }, [showAnimation, imageDimensions]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translation.value }],
  }));

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      await setImage(result.assets[0].uri);

      const dimensions = await getContainImageDimensions(result.assets[0].uri, width - 40, 400);
      setImageDimensions(dimensions);
    }
  };

  return (
    <View style={styles.container}>
      {imageUri ? (
        <View style={[styles.imageWrapper, { maxWidth: imageDimensions.width, maxHeight: imageDimensions.height }]}>
          <TouchableOpacity onPress={pickImage}>
            <Image source={{ uri: imageUri }} style={styles.image} resizeMode="contain" />
          </TouchableOpacity>
          {showAnimation && <Animated.View style={[styles.animationBar, animatedStyle]} />}
        </View>
      ) : (
        <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
          <Text style={styles.uploadText}>{textoPlaceholder}</Text>
          <AntDesign name="arrowup" size={24} color="gray" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: 'black',
    borderWidth: 2,
    borderRadius: 8,
    overflow: 'hidden',
  },
  image: {
    width: 400,
    maxWidth: '100%',
    maxHeight: 400,
    height: undefined,
    aspectRatio: 1,
    top: 0,
    bottom: 0,
  },
  uploadButton: {
    width: 200,
    height: 200,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    gap: 8,
  },
  uploadText: {
    textAlign: 'center',
    fontSize: 16,
    color: 'gray',
  },
  animationBar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 10,
    backgroundColor: 'rgba(255, 0, 0, 0.5)',
  },
});

export default SeleccionarFoto;
