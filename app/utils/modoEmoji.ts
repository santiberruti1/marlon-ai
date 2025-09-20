import { Modos } from '../types/general';

export const getModoEmoji = (modo: Modos): string => {
  switch (modo) {
    case Modos.Seductor:
      return '😈';
    case Modos.Tranquilo:
      return '😏';
    case Modos.Romantico:
      return '🌹';
    case Modos.Gracioso:
      return '😂';
    case Modos.Misterioso:
      return '🕵️';
    case Modos.Automatico:
      return '🤖';
    case Modos.Marlon:
      return '🥵';
    case Modos.WRizz:
      return '🏆';
    case Modos.Vardan:
      return '😮‍💨';
    default:
      return 'as';
  }
};
