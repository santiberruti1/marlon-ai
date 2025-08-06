import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { moderateScale } from 'react-native-size-matters'; // Install if needed
import * as Clipboard from 'expo-clipboard'; // Install expo-clipboard
import i18n from '@/app/i18n';

type Props = {
  message: string;
  isSent?: boolean; // Sent or received message
  backgroundColor?: string; // Optional custom color
  overridePress?: () => void;
};

const MessageBubble: React.FC<Props> = ({ message, isSent = true, backgroundColor, overridePress }) => {
  const bubbleColor = backgroundColor || (isSent ? '#d9fdd2' : 'lightgray');

  // Function to copy the message to clipboard
  const copyToClipboard = async () => {
    await Clipboard.setStringAsync(message); // Copy the message
    Alert.alert(i18n.t('mainComponent.messageCopied')); // Show feedback
  };

  return (
    <TouchableOpacity
      onPress={overridePress ? () => overridePress() : () => copyToClipboard()} // Handle touch to copy
      activeOpacity={0.7} // Visual feedback on touch
    >
      <View
        style={[
          styles.item,
          isSent ? styles.itemOut : styles.itemIn, // Align right or left
        ]}
      >
        <View style={[styles.balloon, { backgroundColor: bubbleColor }]}>
          <Text style={styles.messageText}>{message}</Text>
          <View style={[styles.arrowContainer, isSent ? styles.arrowRightContainer : styles.arrowLeftContainer]}>
            <Svg
              style={isSent ? styles.arrowRight : styles.arrowLeft}
              width={moderateScale(15.5, 0.6)}
              height={moderateScale(17.5, 0.6)}
              viewBox="32.484 17.5 15.515 17.5"
            >
              <Path
                d={
                  isSent
                    ? 'M48,35c-7-4-6-8.75-6-17.5C28,17.5,29,35,48,35z' // Right arrow
                    : 'M38.484,17.5c0,8.75,1,13.5-6,17.5C51.484,35,52.484,17.5,38.484,17.5z' // Left arrow
                }
                fill={bubbleColor}
              />
            </Svg>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  item: {
    marginVertical: moderateScale(7, 2),
    flexDirection: 'row',
  },
  itemIn: {
    marginLeft: 20,
  },
  itemOut: {
    alignSelf: 'flex-end',
    marginRight: 20,
  },
  balloon: {
    maxWidth: moderateScale(200, 2),
    paddingHorizontal: moderateScale(10, 2),
    paddingTop: moderateScale(5, 2),
    paddingBottom: moderateScale(7, 2),
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5, // For Android
  },
  messageText: {
    color: 'black',
    fontSize: 16,
  },
  arrowContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
    flex: 1,
  },
  arrowLeftContainer: {
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
  },
  arrowRightContainer: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  arrowLeft: {
    left: moderateScale(-6, 0.5),
  },
  arrowRight: {
    right: moderateScale(-6, 0.5),
  },
});

export default MessageBubble;
