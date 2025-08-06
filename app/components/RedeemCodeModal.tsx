import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Modal } from 'react-native';
import { typography } from '../utils/theme';
import { useDispatch } from 'react-redux';
import { setSuscripcionActiva, setEditorMode } from '../redux/slices/appSlice';

interface RedeemCodeModalProps {
  visible: boolean;
  onClose: () => void;
}

const RedeemCodeModal: React.FC<RedeemCodeModalProps> = ({ visible, onClose }) => {
  const [redeemCode, setRedeemCode] = useState('');
  const dispatch = useDispatch();

  const handleRedeemCode = () => {
    const code = 'G7#mP!z9@tQ2';
    const editorCode = 'editor123!';
    const validUntil = new Date('2025-08-13');
    const today = new Date();

    if (redeemCode === code && today <= validUntil) {
      dispatch(setSuscripcionActiva(true));
    }

    if (redeemCode === editorCode && today <= validUntil) {
      dispatch(setSuscripcionActiva(true));
      dispatch(setEditorMode(true));
    }

    onClose();
    setRedeemCode('');
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Ingresar código</Text>
          <TextInput
            style={styles.input}
            placeholder={''}
            value={redeemCode}
            onChangeText={setRedeemCode}
            onSubmitEditing={handleRedeemCode}
            returnKeyType="done"
          />
          <TouchableOpacity onPress={handleRedeemCode} style={styles.modalButton}>
            <Text style={styles.modalButtonText}>Confirmar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    marginBottom: 10,
    fontFamily: typography.primaryBold,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    width: '100%',
    marginBottom: 15,
    fontSize: 16,
  },
  modalButton: {
    backgroundColor: 'black',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 10,
  },
  modalButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: typography.primaryMedium,
  },
  cancelText: {
    fontSize: 14,
    color: 'gray',
  },
});

export default RedeemCodeModal;
