import { OnboardingConfig, OnboardingScreen } from '../types/onboarding';
import { Paises, RangosEdades } from '../types/general';
import { getCountryEmoji } from '../utils/countryEmoji';
import i18n from '../i18n';

// Create a function that returns the current config with the latest translations
export const getOnboardingConfig = (): OnboardingConfig => ({
  screens: [
    {
      id: 'intro1',
      type: 'intro',
      title: i18n.t('onboarding.intro.title'),
      subtitle: i18n.t('onboarding.intro.subtitle'),
      image: require('../../assets/images/chamuyo-logo.png'),
      buttonText: i18n.t('onboarding.intro.buttonText'),
    },
    {
      id: 'country',
      type: 'question',
      title: i18n.t('onboarding.country.title'),
      subtitle: i18n.t('onboarding.country.subtitle'),
      multipleSelection: false,
      options: Object.values(Paises).map((pais) => ({
        id: pais,
        label: pais,
        description: '',
        icon: getCountryEmoji(pais),
      })),
      buttonText: i18n.t('onboarding.country.buttonText'),
      search: i18n.t('onboarding.country.search'),
    },
    {
      id: 'age',
      type: 'question',
      title: i18n.t('onboarding.age.title'),
      subtitle: i18n.t('onboarding.age.subtitle'),
      multipleSelection: false,
      options: Object.values(RangosEdades).map((edad) => ({
        id: edad,
        label: edad,
        description: '',
        icon: '',
      })),
      buttonText: i18n.t('onboarding.age.buttonText'),
    },
    {
      id: 'platforms',
      type: 'question',
      title: i18n.t('onboarding.platforms.title'),
      subtitle: i18n.t('onboarding.platforms.subtitle'),
      multipleSelection: true,
      options: [
        {
          id: 'whatsapp',
          label: i18n.t('onboarding.platforms.options.whatsapp'),
          description: '',
          image: require('../../assets/images/platforms/whatsapp.png'),
        },
        {
          id: 'instagram',
          label: i18n.t('onboarding.platforms.options.instagram'),
          description: '',
          image: require('../../assets/images/platforms/instagram.png'),
        },
        {
          id: 'tinder',
          label: i18n.t('onboarding.platforms.options.tinder'),
          description: '',
          image: require('../../assets/images/platforms/tinder.png'),
        },
        {
          id: 'bumble',
          label: i18n.t('onboarding.platforms.options.bumble'),
          description: '',
          image: require('../../assets/images/platforms/bumble.png'),
        },
        {
          id: 'facebook',
          label: i18n.t('onboarding.platforms.options.facebook'),
          description: '',
          image: require('../../assets/images/platforms/facebook.png'),
        },
        {
          id: 'snapchat',
          label: i18n.t('onboarding.platforms.options.snapchat'),
          description: '',
          image: require('../../assets/images/platforms/snapchat.png'),
        },
        {
          id: 'other',
          label: i18n.t('onboarding.platforms.options.other'),
          description: '',
          icon: '✨',
        },
      ],
      buttonText: i18n.t('onboarding.platforms.buttonText'),
    },
    {
      id: 'target',
      type: 'question',
      title: i18n.t('onboarding.target.title'),
      subtitle: i18n.t('onboarding.target.subtitle'),
      multipleSelection: false,
      options: [
        {
          id: 'women',
          label: i18n.t('onboarding.target.options.women'),
          description: '',
          icon: '👩',
        },
        {
          id: 'men',
          label: i18n.t('onboarding.target.options.men'),
          description: '',
          icon: '👨',
        },
      ],
      buttonText: i18n.t('onboarding.target.buttonText'),
    },
    {
      id: 'goals',
      type: 'question',
      title: i18n.t('onboarding.goals.title'),
      subtitle: i18n.t('onboarding.goals.subtitle'),
      multipleSelection: true,
      options: [
        {
          id: 'dates',
          label: i18n.t('onboarding.goals.options.dates'),
          description: '',
          icon: '❤️',
        },
        {
          id: 'improve',
          label: i18n.t('onboarding.goals.options.improve'),
          description: '',
          icon: '💬',
        },
        {
          id: 'relationship',
          label: i18n.t('onboarding.goals.options.relationship'),
          description: '',
          icon: '🔒',
        },
        {
          id: 'enamorar',
          label: i18n.t('onboarding.goals.options.enamorar'),
          description: '',
          icon: '💌',
        },
        {
          id: 'fun',
          label: i18n.t('onboarding.goals.options.fun'),
          description: '',
          icon: '😜',
        },
      ],
      buttonText: i18n.t('onboarding.goals.buttonText'),
    },
    {
      id: 'stats',
      type: 'stats',
      title: i18n.t('onboarding.stats.title'),
      subtitle: i18n.t('onboarding.stats.subtitle'),
    },
    {
      id: 'experience',
      type: 'question',
      title: i18n.t('onboarding.experience.title'),
      subtitle: i18n.t('onboarding.experience.subtitle'),
      multipleSelection: false,
      options: [
        {
          id: 'beginner',
          label: i18n.t('onboarding.experience.options.beginner'),
          description: '',
          icon: '🥚',
        },
        {
          id: 'intermediate',
          label: i18n.t('onboarding.experience.options.intermediate'),
          description: '',
          icon: '🐣',
        },
        {
          id: 'pro',
          label: i18n.t('onboarding.experience.options.pro'),
          description: '',
          icon: '🦅',
        },
      ],
      buttonText: i18n.t('onboarding.experience.buttonText'),
    },
    {
      id: 'demo',
      type: 'demo',
      title: i18n.t('onboarding.demo.title'),
      subtitle: i18n.t('onboarding.demo.subtitle'),
      images: [
        i18n.locale === 'en' 
          ? require('../../assets/images/demo/demo1_en.jpeg')
          : require('../../assets/images/demo/demo1.png'),
        i18n.locale === 'en'
          ? require('../../assets/images/demo/demo2_en.jpeg') 
          : require('../../assets/images/demo/demo2.png'),
        i18n.locale === 'en'
          ? require('../../assets/images/demo/demo3_en.jpeg')
          : require('../../assets/images/demo/demo3.png'),
      ],
      titles: [
        i18n.t('onboarding.demo.titles.0'),
        i18n.t('onboarding.demo.titles.1'),
        i18n.t('onboarding.demo.titles.2'),
      ],
      subtitles: [
        i18n.t('onboarding.demo.subtitles.0'),
        i18n.t('onboarding.demo.subtitles.1'),
        i18n.t('onboarding.demo.subtitles.2'),
      ],
      buttonText: i18n.t('onboarding.demo.buttonText'),
    },
    {
      id: 'review1',
      type: 'review',
      title: i18n.t('onboarding.review.title'),
      subtitle: i18n.t('onboarding.review.subtitle'),
      testimonials: [
        {
          id: 'testimonial1',
          name: i18n.t('onboarding.review.testimonials.testimonial1.name'),
          rating: 5,
          comment: i18n.t('onboarding.review.testimonials.testimonial1.comment'),
          avatar: i18n.locale === 'en'
            ? require('../../assets/images/avatars/avatar1_en.png')
            : require('../../assets/images/avatars/avatar1.png'),
        },
        {
          id: 'testimonial2',
          name: i18n.t('onboarding.review.testimonials.testimonial2.name'),
          rating: 5,
          comment: i18n.t('onboarding.review.testimonials.testimonial2.comment'),
          avatar: i18n.locale === 'en'
            ? require('../../assets/images/avatars/avatar2_en.png')
            : require('../../assets/images/avatars/avatar2.png'),
        },
      ],
      buttonText: i18n.t('onboarding.review.buttonText'),
    },
    {
      id: 'loading',
      type: 'loading',
      title: i18n.t('onboarding.loading.title'),
      subtitle: i18n.t('onboarding.loading.subtitle'),
      metrics: [
        {
          key: 'seductor',
          label: i18n.t('onboarding.loading.metrics.seductor'),
          icon: '😈',
        },
        {
          key: 'gracioso',
          label: i18n.t('onboarding.loading.metrics.gracioso'),
          icon: '😂',
        },
        {
          key: 'misterioso',
          label: i18n.t('onboarding.loading.metrics.misterioso'),
          icon: '🕵️',
        },
        {
          key: 'romantico',
          label: i18n.t('onboarding.loading.metrics.romantico'),
          icon: '🌹',
        },
        {
          key: 'directo',
          label: i18n.t('onboarding.loading.metrics.directo'),
          icon: '🎯',
        },
      ],
      buttonText: i18n.t('onboarding.loading.buttonText'),
    },
    {
      id: 'completion',
      type: 'completion',
      title: i18n.t('onboarding.completion.title'),
      subtitle: i18n.t('onboarding.completion.subtitle'),
      buttonText: i18n.t('onboarding.completion.buttonText'),
    },
  ] as OnboardingScreen[],
});
