import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, ActivityIndicator, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Entypo from '@expo/vector-icons/Entypo';
import analytics from '@react-native-firebase/analytics';
import { getFeatureFlag, FEATURE_FLAGS } from '@/app/services/featureFlags';

import { spaces, typography } from '@/app/utils/theme';
//Creo que en la prebuild de v1.2.0 algo cambio en la congiruacion que aparece todo en rojo jaja
import { useDispatch } from 'react-redux';
import { setSuscripcionActiva } from '@/app/redux/slices/appSlice';

import Purchases, { PurchasesOffering } from 'react-native-purchases';
import openLinkInBrowser from '@/app/utils/openLink';
import i18n from '@/app/i18n';
import RedeemCodeModal from '@/app/components/RedeemCodeModal';
import { showToast } from '@/app/utils/toast';

const OFFLINE_MODE = process.env.EXPO_PUBLIC_OFFLINE_MODE;

const Suscripcion = () => {
  const [isPruebaGratutitaActivada, setIsPruebaGratuitaActivada] = useState(true);
  const [suscripcionAnual, setSuscripcionAnual] = useState(true);
  const [currentOffering, setCurrentOffering] = useState<PurchasesOffering | null>(null);
  const [isFreeTrialEligible, setIsFreeTrialEligible] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [redeemVisible, setRedeemVisible] = useState(false);
  const [showCloseButton, setShowCloseButton] = useState(false);
  const [showAndroidAnnualPrice, setShowAndroidAnnualPrice] = useState(false);
  const [localPrices, setLocalPrices] = useState<{ annual: string; weekly: string }>({ annual: '', weekly: '' });
  const [pricesLoaded, setPricesLoaded] = useState(false);

  const togglePruebaGratuitaSwitch = async () => {
    const activated = isPruebaGratutitaActivada;
    setIsPruebaGratuitaActivada((previousState) => !previousState);
    await analytics().logEvent('togglePruebaGratuitaSwitch', {
      valor: !activated,
    });
  };

  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();

  useEffect(() => {
    const setup = async () => {
      await elegirSuscripcionAnual();

      // Set initial prices
      if (Platform.OS === 'android') {
        try {
          const offerings = await Purchases.getOfferings();
          const defaultOffering = offerings.all['default'];
          const weeklyOffering = offerings.all['weekly'];

          if (defaultOffering?.availablePackages[0]?.product) {
            const annualPrice = defaultOffering.availablePackages[0].product.priceString;
            setLocalPrices((prev) => ({ ...prev, annual: annualPrice }));
          }

          if (weeklyOffering?.availablePackages[0]?.product) {
            const weeklyPrice = weeklyOffering.availablePackages[0].product.priceString;
            setLocalPrices((prev) => ({ ...prev, weekly: weeklyPrice }));
          }

          setPricesLoaded(true); // Mark prices as loaded
        } catch (error) {
          console.error('Error loading prices:', error);
          showToast('error', i18n.t('subscription.error'), i18n.t('subscription.errorSubtitle'));
          // setPricesLoaded(true); // Still mark as loaded to show fallback
        }
      } else {
        setPricesLoaded(true); // For iOS, mark as loaded immediately
      }
    };

    setup().catch(console.log);
  }, []);

  useEffect(() => {
    const checkFreeTrialEligibility = async () => {
      try {
        const offerings = await Purchases.getOfferings();
        const defaultOffering = offerings.all['default'];

        if (defaultOffering && defaultOffering.availablePackages.length > 0) {
          const freeTrialPackage = defaultOffering.availablePackages.find(
            (pkg) => pkg.product.introPrice && pkg.product.introPrice.periodUnit // Check if introPrice exists
          );

          const isFreeTrialEligible = !!freeTrialPackage;
          setIsFreeTrialEligible(isFreeTrialEligible);
          if (!isFreeTrialEligible) {
            setIsPruebaGratuitaActivada(false);
          }

          // console.log('setIsFreeTrialEligible:', !!freeTrialPackage);
        }
      } catch (error) {
        console.error('Error checking free trial eligibility:', error);
      }
    };

    checkFreeTrialEligibility();
  }, []);

  useEffect(() => {
    const checkCloseButtonVisibility = () => {
      const shouldShow = OFFLINE_MODE || getFeatureFlag('SHOW_SUBSCRIPTION_CLOSE_BUTTON');
      console.log('shouldShow: ', shouldShow);
      setShowCloseButton(shouldShow);
    };

    const checkAndroidAnnualPrice = () => {
      const shouldShow = Platform.OS === 'android' && getFeatureFlag('ANDROID_ANNUAL_PRICE');
      setShowAndroidAnnualPrice(shouldShow);
    };

    checkCloseButtonVisibility();
    checkAndroidAnnualPrice();
  }, []);

  const confirmarSuscripcion = async () => {
    try {
      setIsLoading(true);
      const packageToPurchase = currentOffering?.availablePackages[Number(isPruebaGratutitaActivada)];
      if (packageToPurchase) {
        console.log('packageToPurchase: ', packageToPurchase);
        const purchase = await Purchases.purchasePackage(packageToPurchase);
        console.log('Purchase successful:', purchase);
        if (typeof purchase.customerInfo.entitlements.active['pro'] !== 'undefined') {
          dispatch(setSuscripcionActiva(true));
          // Paywall will be dismissed automatically
          await analytics().logEvent('confirmarSuscripcion', {
            offering: currentOffering.availablePackages[Number(isPruebaGratutitaActivada)]?.product?.identifier,
          });
        }
      } else {
        await analytics().logEvent('cerrarConfirmarSuscripcion');
      }
      await analytics().logEvent('botonConfirmarSuscripcion');
    } catch (error) {
      await analytics().logEvent('cerrarConfirmarSuscripcion');
      console.error('Purchase failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const elegirSuscripcionAnual = async () => {
    setSuscripcionAnual(true);
    const offerings = await Purchases.getOfferings();
    console.log(offerings);
    const defaultOffering = offerings.all['default'];
    console.log('defaultOffering: ', defaultOffering);
    setCurrentOffering(defaultOffering);

    if (Platform.OS === 'android' && defaultOffering?.availablePackages[0]?.product) {
      const price = defaultOffering.availablePackages[0].product.priceString;
      setLocalPrices((prev) => ({ ...prev, annual: price }));
    }

    await analytics().logEvent('elegirSuscripcionAnual');
  };

  const elegirSuscripcionSemanal = async () => {
    setSuscripcionAnual(false);
    const offerings = await Purchases.getOfferings();
    const weeklyOffering = offerings.all['weekly'];
    setCurrentOffering(weeklyOffering);

    if (Platform.OS === 'android' && weeklyOffering?.availablePackages[0]?.product) {
      const price = weeklyOffering.availablePackages[0].product.priceString;
      setLocalPrices((prev) => ({ ...prev, weekly: price }));
    }

    await analytics().logEvent('elegirSuscripcionSemanal');
  };

  const cerrarPantalla = async () => {
    // Paywall will be dismissed automatically
    await analytics().logEvent('skipSuscripcion');
  };

  const restaurarCompra = async () => {
    try {
      const restore = await Purchases.restorePurchases();
      console.log(restore);
      // ... check restored purchaserInfo to see if entitlement is now active
      if (typeof restore.entitlements.active['pro'] !== 'undefined') {
        console.log('Restaurar compra');
        dispatch(setSuscripcionActiva(true));
        // Paywall will be dismissed automatically
        await analytics().logEvent('restaurarCompra');
        // await clearKey(keys.messageLimits);
      }
    } catch (e) {}
  };

  // Helper functions for price display
  const getAnnualPriceDisplay = () => {
    if (Platform.OS === 'android' && showAndroidAnnualPrice) {
      if (!pricesLoaded) {
        return (
          <View style={styles.priceLoadingContainer}>
            <ActivityIndicator size="small" color="#3B82F6" />
            {/* <Text style={[styles.precioText, styles.loadingText]}>{i18n.t('subscription.loading')}</Text> */}
          </View>
        );
      }
      return (
        <Text style={styles.precioText}>
          {localPrices.annual
            ? `${localPrices.annual} ${i18n.t('subscription.plans.annual.period')}`
            : i18n.t('subscription.plans.annual.weekly')}
        </Text>
      );
    }
    return <Text style={styles.precioText}>{i18n.t('subscription.plans.annual.weekly')}</Text>;
  };

  const getWeeklyPriceDisplay = () => {
    if (Platform.OS === 'android') {
      if (!pricesLoaded) {
        return (
          <View style={styles.priceLoadingContainer}>
            <ActivityIndicator size="small" color="#3B82F6" />
            {/* <Text style={[styles.precioText, styles.loadingText]}>{i18n.t('subscription.loading')}</Text> */}
          </View>
        );
      }
      return (
        <Text style={styles.precioText}>
          {localPrices.weekly
            ? `${localPrices.weekly} ${i18n.t('subscription.plans.weekly.period')}`
            : i18n.t('subscription.plans.weekly.price')}
        </Text>
      );
    }
    return <Text style={styles.precioText}>{i18n.t('subscription.plans.weekly.price')}</Text>;
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="black" />
        </View>
      )}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '90%',
          paddingTop: 16,
          flex: 20,
        }}
      >
        {/* <View style={{ flex: 1, alignItems: 'center', width: 30, backgroundColor: 'red' }}> */}
        <Text style={styles.logo} numberOfLines={0}>
          {isPruebaGratutitaActivada ? i18n.t('subscription.title') : i18n.t('subscription.unlock.title')}
        </Text>
        {/* </View> */}
        {showCloseButton && (
          <TouchableOpacity onPress={() => cerrarPantalla()}>
            <Entypo name="cross" size={24} color="gray" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.descripcionesContainer}>
        <Text style={styles.textoDescripcion}>{i18n.t('subscription.benefits.moreDates')}</Text>
        <Text style={styles.textoDescripcion}>{i18n.t('subscription.benefits.newModel')}</Text>
        <Text style={styles.textoDescripcion}>{i18n.t('subscription.benefits.respondStory')}</Text>
        <Text style={styles.textoDescripcion}>{i18n.t('subscription.benefits.cancelAnytime')}</Text>
      </View>

      {/* {currentOffering && (
        <View>
          <Text style={{ color: 'white' }}>Current Offering: {currentOffering.identifier}</Text>
          <Text style={{ color: 'white' }}>Package Count: {currentOffering.availablePackages.length}</Text>
          {currentOffering.availablePackages.map((pkg, index) => {
            return (
              <Text key={index} style={{ color: 'white' }}>
                {pkg.product.identifier}
              </Text>
            );
          })}
        </View>
      )} */}

      <View style={styles.botonesContainer}>
        <View style={styles.botonesUpperContainer}>
          {isFreeTrialEligible && (
            <View style={styles.activarContainer}>
              <Text style={styles.activarText}>{i18n.t('subscription.freeTrial')}</Text>

              <Switch onValueChange={togglePruebaGratuitaSwitch} value={isPruebaGratutitaActivada} />
            </View>
          )}
          <TouchableOpacity
            style={[
              styles.planAnualContainer,
              suscripcionAnual && { borderColor: 'black', borderWidth: 2, backgroundColor: '#F9FAFB' },
              !suscripcionAnual && { backgroundColor: 'white' },
            ]}
            onPress={() => elegirSuscripcionAnual()}
          >
            <View style={styles.planAnualHeader}>
              <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>
                {i18n.t('subscription.plans.annual.save')}
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                paddingVertical: 8,
                paddingHorizontal: 16,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={[styles.checkbox, suscripcionAnual && styles.checkboxSelected]} />
                <View>
                  <Text style={[styles.planText, { paddingVertical: 4 }, suscripcionAnual && { color: '#1F2937' }]}>
                    {i18n.t('subscription.plans.annual.title')}
                  </Text>
                </View>
              </View>
              {getAnnualPriceDisplay()}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.planSemanalContainer,
              !suscripcionAnual && { borderColor: 'black', borderWidth: 2, backgroundColor: '#F9FAFB' },
              suscripcionAnual && { backgroundColor: 'white' },
            ]}
            onPress={() => elegirSuscripcionSemanal()}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={[styles.checkbox, !suscripcionAnual && styles.checkboxSelected]} />
              <Text style={[styles.planText, !suscripcionAnual && { color: '#1F2937' }]}>
                {i18n.t('subscription.plans.weekly.title')}
              </Text>
            </View>
            {getWeeklyPriceDisplay()}
          </TouchableOpacity>

          <Text style={[styles.disclaimerText, { paddingVertical: 0, paddingTop: 10, minHeight: 0 }]}>
            {i18n.t(`subscription.plans.banner.${isPruebaGratutitaActivada ? 'trial' : 'noTrial'}`)}
          </Text>
        </View>

        <View style={{ justifyContent: 'space-between' }}>
          <TouchableOpacity
            style={[styles.botonContinuar, !pricesLoaded && Platform.OS === 'android' && styles.botonContinuarDisabled]}
            onPress={() => confirmarSuscripcion()}
            disabled={!pricesLoaded && Platform.OS === 'android'}
          >
            <Text style={styles.continuarText}>
              {!pricesLoaded && Platform.OS === 'android'
                ? i18n.t('subscription.loading')
                : i18n.t('subscription.continue')}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.legalText, { paddingVertical: 0, color: 'gray', paddingTop: 20 }]}>
            {Platform.OS === 'android' && !pricesLoaded
              ? ''
              : Platform.OS === 'android'
              ? isPruebaGratutitaActivada
                ? i18n.t(`subscription.priceMessages.${suscripcionAnual ? 'trialAnnual' : 'trialWeekly'}`, {
                    price: suscripcionAnual ? localPrices.annual : localPrices.weekly,
                  })
                : i18n.t(`subscription.priceMessages.${suscripcionAnual ? 'noTrialAnnual' : 'noTrialWeekly'}`, {
                    price: suscripcionAnual ? localPrices.annual : localPrices.weekly,
                  })
              : i18n.t(
                  `subscription.priceMessages.${isPruebaGratutitaActivada ? 'trial' : 'noTrial'}${
                    suscripcionAnual ? 'Annual' : 'Weekly'
                  }`
                )}
          </Text>
        </View>
      </View>

      <View style={styles.legalContainer}>
        <TouchableOpacity
          style={styles.legalSemiContainer}
          onPress={() =>
            openLinkInBrowser(
              'https://doc-hosting.flycricket.io/chamuyoai-privacy-policy/49abb7ff-3005-47a6-9115-fbf9510164f2/privacy'
            )
          }
        >
          <Text style={styles.legalText}>{i18n.t('subscription.legal.privacy')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.legalSemiContainer}
          onPress={() =>
            openLinkInBrowser(
              'https://doc-hosting.flycricket.io/chamuyoai-terms-of-use/a4b13dc3-ff26-4ba5-873e-4915ee28a237/terms'
            )
          }
        >
          <Text style={styles.legalText}>{i18n.t('subscription.legal.terms')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.legalSemiContainer} onPress={() => restaurarCompra()}>
          <Text style={styles.legalText}>{i18n.t('subscription.legal.restore')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.legalSemiContainer} onPress={() => setRedeemVisible(true)}>
          <Text style={styles.legalText}>{i18n.t('common.redeem')}</Text>
        </TouchableOpacity>
      </View>

      <RedeemCodeModal visible={redeemVisible} onClose={() => setRedeemVisible(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    padding: spaces.basePadding,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  background: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '100%',
    flex: 1,
  },
  logo: {
    fontWeight: 800,
    fontSize: 28,
    color: 'black',
    fontFamily: typography.primaryBold,
    textAlign: 'center',
    flexWrap: 'wrap',
    width: '100%',
  },
  descripcionesContainer: {
    gap: 8,
    flex: 20,
    // justifyContent: 'center'
  },
  textoDescripcion: {
    color: 'black',
    fontSize: 16,
    fontFamily: typography.primaryMedium,
  },
  botonesContainer: {
    width: '100%',
    justifyContent: 'space-between',
    flex: 55,
  },
  botonesUpperContainer: {
    gap: 8,
  },
  activarContainer: {
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activarText: {
    color: '#1F2937',
  },
  planAnualContainer: {
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: 'white',
    borderColor: 'gray',
    borderWidth: 2,
  },
  planAnualHeader: {
    backgroundColor: '#3B82F6',
    paddingVertical: 4,
    width: '100%',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planSemanalContainer: {
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderColor: 'gray',
    borderWidth: 2,
  },
  planText: {
    fontSize: 16,
    color: 'gray',
  },
  precioText: {
    color: '#1F2937',
    fontWeight: 800,
    fontSize: 16,
  },
  botonContinuar: {
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 8,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  botonContinuarDisabled: {
    backgroundColor: '#9CA3AF',
    opacity: 0.6,
  },
  continuarText: {
    color: 'white',
    fontWeight: 700,
    fontSize: 16,
    fontFamily: typography.primarySemiBold,
  },
  legalContainer: {
    flex: 5,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  legalSemiContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  },
  disclaimerText: {
    color: 'black',
    fontSize: 15,
    textAlign: 'center',
  },
  legalText: {
    color: '#1F2937',
    fontSize: 13,
    textAlign: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'gray',
    backgroundColor: 'transparent',
  },
  checkboxSelected: {
    backgroundColor: '#3B82F6',
    // borderColor: '#3B82F6',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  priceLoadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    color: '#6B7280',
    fontStyle: 'italic',
  },
});

export default Suscripcion;
