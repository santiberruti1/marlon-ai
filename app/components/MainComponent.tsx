import React, { useEffect, useRef, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Modal,
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AntDesign from '@expo/vector-icons/AntDesign';

import SeleccionarFoto from '@/app/components/SeleccionarFoto';
import MessageBubble from '@/app/components/MessageBubble';
import { AppNavigatorProp } from '../types/navigation';

import { AllowedLimitObject, Modos } from '@/app/types/general';
import Linea from '@/app/components/Linea';
import { useDispatch, useSelector } from 'react-redux';
import { AppState } from '@/app/types/state';
import { setModo } from '@/app/redux/slices/appSlice';
import { useSuperwallPaywall } from '@/app/hooks/useSuperwallPaywall';
import { keys, storeData } from '@/app/utils/asyncStorage';
import Header from '@/app/components/Header';
import { getModoEmoji } from '@/app/utils/modoEmoji';
import { InputMessage } from '../types/openAI';
import { checkMessageLimits, incrementMessageLimitCounters, MODO_DEFAULT } from '../utils/quota';
import { showToast } from '../utils/toast';
import i18n from '@/app/i18n';

const MAX_CONTADOR_MENSAJES = 100;

type Props = {
  navigation: AppNavigatorProp;
  contadorRespuestas: number;
  setContadorRespuestas: (arg0: any) => void;
  isLoading: boolean;
  respuesta: InputMessage[][];
  transcripcion?: InputMessage[] | string;
  setImage: (arg0: string) => void;
  textoPlaceholder?: string;
  ready?: boolean;
  modos?: boolean;
};

const MainComponent: React.FC<Props> = ({
  navigation,
  contadorRespuestas,
  setContadorRespuestas,
  respuesta,
  isLoading,
  transcripcion,
  setImage,
  textoPlaceholder,
  ready = false,
  modos = true,
}) => {
  const { modo, suscripcionActiva, editorMode } = useSelector((state: AppState) => state.app);

  const [mensajesSugeridos, setMensajesSugeridos] = useState<InputMessage[][]>([]);
  const [bloqueadoPorLimite, setBloqueadoPorLimite] = useState<AllowedLimitObject>({ allowed: true });
  const [contadorMensajes, setContadorMensajes] = useState(0);
  const [showUpButton, setShowUpButton] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingMessage, setEditingMessage] = useState<{
    outerIndex: number;
    innerIndex: number;
    content: string;
  } | null>(null);

  const scrollViewRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();

  const dispatch = useDispatch();
  const { showPaywall } = useSuperwallPaywall();

  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 50);
  }, [mensajesSugeridos, contadorMensajes]);

  useEffect(() => {
    setModalVisible(!!editingMessage);
  }, [editingMessage]);

  useEffect(() => {
    const handleIniciarContadorRespuestas = async () => {
      if (!transcripcion || contadorRespuestas > 0) return;

      const respuestaLimite = await checkMessageLimits();
      console.log('respuestaLimite: ', respuestaLimite);
      if (!respuestaLimite.allowed) {
        setBloqueadoPorLimite(respuestaLimite);
        return;
      }

      setContadorRespuestas(1);
    };
    handleIniciarContadorRespuestas();
  }, [transcripcion]);

  useEffect(() => {
    const handleRespuesta = async () => {
      console.log(respuesta);
      if (contadorRespuestas === 0 || !respuesta || !respuesta.length) return;
      await incrementMessageLimitCounters();

      setMensajesSugeridos((mensajesSugeridos) => [...mensajesSugeridos, ...respuesta]);
      setContadorMensajes((contadorMensajes) => contadorMensajes + 1);
    };

    // Call the async function
    handleRespuesta();
  }, [respuesta]);

  const getTextoPorNumero = (numero: number) => {
    if (numero <= 2) {
      return i18n.t('mainComponent.giveMoreResponses.few');
    } else if (numero === 3) {
      return i18n.t('mainComponent.giveMoreResponses.some');
    } else if (numero === 4) {
      return i18n.t('mainComponent.giveMoreResponses.more');
    } else if (numero === 5) {
      return i18n.t('mainComponent.giveMoreResponses.fuel');
    } else if (numero < 10) {
      return i18n.t('common.giveMore');
    } else if (numero == 11) {
      return i18n.t('mainComponent.giveMoreResponses.dontTry');
    } else if (numero == 12) {
      return i18n.t('mainComponent.giveMoreResponses.lost');
    } else {
      return i18n.t('common.giveMore');
    }
  };

  const handleScroll = (event: any) => {
    const scrollOffsetY = event.nativeEvent.contentOffset.y;
    setShowUpButton(scrollOffsetY > 100);
  };

  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  //Todo: Cuando se cambia de modo y hay mensajes que todavia no se renderearon de la respuesta anterior
  //capaz podriamos borrar esos y que traiga nuevos, si no en el dame mas va a mostrar mensajes del modo anterior y es raro
  const switchModo = () => {
    // Truncate mensajesSugeridos to include only the rendered messages
    setMensajesSugeridos((mensajesSugeridos) => mensajesSugeridos.slice(0, contadorMensajes));

    // Switch to the next mode
    const modosArray = Object.values(Modos);
    const currentIndex = modosArray.indexOf(modo);
    const nextIndex = (currentIndex + 1) % modosArray.length;
    dispatch(setModo(modosArray[nextIndex]));
    storeData(keys.modo, modosArray[nextIndex]);
  };

  const pedirNuevaRespuesta = async () => {
    if (contadorMensajes == MAX_CONTADOR_MENSAJES || (!ready && !transcripcion)) return;

    const respuestaLimite = await checkMessageLimits();
    console.log('respuestaLimite: ', respuestaLimite);
    if (!respuestaLimite.allowed) {
      setBloqueadoPorLimite(respuestaLimite);
      return;
    }

    if (contadorMensajes >= mensajesSugeridos.length) {
      setContadorRespuestas((contadorRespuestas: number) => contadorRespuestas + 1);
    } else {
      setContadorMensajes((contadorMensajes) => contadorMensajes + 1);
    }
  };

  const resetearMensajes = () => {
    setContadorMensajes(0);
    setMensajesSugeridos([]);
    setContadorRespuestas(0);
  };

  const bloqueadoPorSuscripcion = () => {
    // Tambien poner restriccion de contar mensajes de prueba
    // y tambien habria que chequear la restriccion antes de transcibir imagen
    if (!suscripcionActiva && (modo != MODO_DEFAULT || !bloqueadoPorLimite.allowed)) {
      return true;
    }

    return false;
  };

  const seleccionarFoto = async (imageUri: string) => {
    const base64Image = await FileSystem.readAsStringAsync(imageUri, {
      encoding: 'base64',
    });

    resetearMensajes();
    setImage(base64Image);
  };

  const handleBloqueadoPorSuscripcion = async () => {
    if (modo != MODO_DEFAULT) {
      showToast(
        'info',
        i18n.t('mainComponent.subscriptionRequired.proRequired'),
        i18n.t('mainComponent.subscriptionRequired.proMode', { mode: i18n.t(`modes.${modo}`) })
      );
    }
    if (!bloqueadoPorLimite.allowed) {
      showToast('info', i18n.t('limits.totalReached'), i18n.t('mainComponent.subscriptionRequired.limitReached'));
    }

    console.log('🚀 MainComponent: Showing paywall for subscription block');
    try {
      await showPaywall('campaign_trigger'); // Use default Superwall placement
      console.log('✅ MainComponent: Paywall triggered successfully');
    } catch (error) {
      console.error('❌ MainComponent: Failed to show paywall:', error);
    }
  };

  const handleAddMessage = () => {
    if (editingMessage) {
      setMensajesSugeridos((prev) => {
        const updated = [...prev];
        const array = [...updated[editingMessage.outerIndex]];

        array.splice(editingMessage.innerIndex + 1, 0, {
          role: 'sender',
          content: '',
        });

        updated[editingMessage.outerIndex] = array;
        return updated;
      });

      // Cierra el modal y elimina el estado de edición
      setModalVisible(false);
      setEditingMessage(null);
    }
  };

  const handleSaveEditedMessage = () => {
    if (editingMessage) {
      setMensajesSugeridos((prev) => {
        const updated = [...prev];
        const array = [...updated[editingMessage.outerIndex]];
        array[editingMessage.innerIndex] = {
          ...array[editingMessage.innerIndex],
          content: editingMessage.content,
        };
        updated[editingMessage.outerIndex] = array;
        return updated;
      });
    }
    setModalVisible(false);
    setEditingMessage(null);
  };

  return (
    <>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Header navigation={navigation} spaced volver logo />

        <View style={styles.scrollContainer}>
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={styles.scrollContent}
            onScroll={handleScroll}
            scrollEventThrottle={16}
          >
            <View style={styles.emptyView} />
            {textoPlaceholder && (
              <SeleccionarFoto
                setImage={(result) => seleccionarFoto(result)}
                textoPlaceholder={textoPlaceholder}
                showAnimation={isLoading && contadorMensajes === 0}
              />
            )}

            {mensajesSugeridos.slice(0, contadorMensajes).map((arrayMensaje, index) => (
              <View key={index}>
                {Array.isArray(arrayMensaje) &&
                  arrayMensaje.map((mensaje, subIndex) => (
                    <React.Fragment key={subIndex}>
                      {subIndex == 0 && <Linea texto={i18n.t('mainComponent.option', { number: index + 1 })} />}
                      <MessageBubble
                        key={subIndex}
                        message={mensaje.content}
                        isSent={mensaje.role == 'sender'}
                        overridePress={
                          editorMode
                            ? () =>
                                setEditingMessage({
                                  outerIndex: index,
                                  innerIndex: subIndex,
                                  content: mensaje.content,
                                })
                            : undefined
                        }
                      />
                    </React.Fragment>
                  ))}
              </View>
            ))}

            <View style={{ height: 30 }} />
          </ScrollView>
        </View>

        <View style={styles.bottomButtonsContainer}>
          {showUpButton && (
            <TouchableOpacity style={styles.upButtonContainer} onPress={() => scrollToTop()}>
              <AntDesign name="arrowup" size={20} color="white" />
            </TouchableOpacity>
          )}
          <View style={styles.bottomButtonsSubContainer}>
            {modos && (
              <TouchableOpacity style={styles.modoButton} onPress={() => switchModo()}>
                <Text style={styles.goBackText}>
                  {i18n.t(`modes.${modo}`)} {getModoEmoji(modo)}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[
                styles.dameOtraButton,
                ((!ready && !transcripcion) || isLoading || bloqueadoPorSuscripcion()) && { opacity: 0.5 },
              ]}
              onPress={() => (!bloqueadoPorSuscripcion() ? pedirNuevaRespuesta() : handleBloqueadoPorSuscripcion())}
              disabled={(!ready && !transcripcion) || isLoading}
            >
              {isLoading && <ActivityIndicator size="small" color="white" />}
              <Text style={styles.bottomButtonText}>{getTextoPorNumero(contadorMensajes)}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <Modal visible={modalVisible && editorMode} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <TextInput
              value={editingMessage?.content}
              onChangeText={(text) => setEditingMessage((prev) => (prev ? { ...prev, content: text } : null))}
              multiline
              style={styles.modalInput}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity onPress={handleSaveEditedMessage} style={styles.modalButton}>
                <Text style={styles.modalButtonText}>{i18n.t('common.saveButton')}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleAddMessage} style={[styles.modalButton, { backgroundColor: '#4CAF50' }]}>
                <Text style={styles.modalButtonText}>+</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelText}>{i18n.t('common.cancel')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFBFF',
  },
  goBackButton: {
    position: 'absolute',
    left: 10,
    zIndex: 1,
    backgroundColor: 'lightgray',
    padding: 10,
    borderRadius: 5,
  },
  goBackText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollContainer: {
    flex: 1,
    marginBottom: 80,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  separatorText: {
    textAlign: 'center',
    fontSize: 14,
    color: 'gray',
    marginVertical: 5,
  },
  bottomButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyView: {
    height: 60,
  },
  bottomButtonsContainer: {
    position: 'absolute',
    bottom: 40,
    left: 10,
    right: 10,
    gap: 8,
  },
  bottomButtonsSubContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  modoButton: {
    backgroundColor: 'lightgray',
    padding: 10,
    borderRadius: 5,
    flex: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dameOtraButton: {
    backgroundColor: '#f0513c',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    flex: 5,
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  upButtonContainer: {
    backgroundColor: 'gray',
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 50,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '90%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    marginBottom: 10,
    fontWeight: 'bold',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    width: '100%',
    marginBottom: 15,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalButton: {
    backgroundColor: '#f0513c',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 10,
  },
  modalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelText: {
    fontSize: 14,
    color: 'gray',
  },
});

export default MainComponent;
