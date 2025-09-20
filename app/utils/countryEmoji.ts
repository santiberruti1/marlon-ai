import { Paises } from '../types/general';

export const getCountryEmoji = (pais: Paises): string => {
  switch (pais) {
    case Paises.Argentina:
      return '🇦🇷';
    case Paises.Bolivia:
      return '🇧🇴';
    case Paises.Chile:
      return '🇨🇱';
    case Paises.Colombia:
      return '🇨🇴';
    case Paises.CostaRica:
      return '🇨🇷';
    case Paises.Cuba:
      return '🇨🇺';
    case Paises.Ecuador:
      return '🇪🇨';
    case Paises.ElSalvador:
      return '🇸🇻';
    case Paises.España:
      return '🇪🇸';
    case Paises.Guatemala:
      return '🇬🇹';
    case Paises.Honduras:
      return '🇭🇳';
    case Paises.Mexico:
      return '🇲🇽';
    case Paises.Nicaragua:
      return '🇳🇮';
    case Paises.Panama:
      return '🇵🇦';
    case Paises.Paraguay:
      return '🇵🇾';
    case Paises.Peru:
      return '🇵🇪';
    case Paises.RepublicaDominicana:
      return '🇩🇴';
    case Paises.Uruguay:
      return '🇺🇾';
    case Paises.Venezuela:
      return '🇻🇪';
    case Paises.EstadosUnidos:
      return '🇺🇸';
    case Paises.Canada:
      return '🇨🇦';
    case Paises.Inglaterra:
      return '🏴󠁧󠁢󠁥󠁮󠁧󠁿';
    case Paises.Australia:
      return '🇦🇺';
    case Paises.NuevaZelanda:
      return '🇳🇿';
    case Paises.Irlanda:
      return '🇮🇪';
    case Paises.Escocia:
      return '🏴󠁧󠁢󠁳󠁣󠁴󠁿';
    case Paises.Gales:
      return '🏴󠁧󠁢󠁷󠁬󠁳󠁿';
    case Paises.Sudafrica:
      return '🇿🇦';
    case Paises.Jamaica:
      return '🇯🇲';
    case Paises.Singapur:
      return '🇸🇬';
    case Paises.Filipinas:
      return '🇵🇭';
    case Paises.India:
      return '🇮🇳';
    default:
      return '🌎';
  }
};
