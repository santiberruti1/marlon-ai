export enum Modos {
  Seductor = 'Seductor',
  Tranquilo = 'Tranquilo',
  Romantico = 'Romántico',
  Gracioso = 'Gracioso',
  Misterioso = 'Misterioso',
  Automatico = 'Automático',
  Marlon = 'Marlon',
  WRizz = 'W Rizz',
  Vardan = 'Vardan',
}

export enum RangosEdades {
  Adolecente = '15 - 17',
  Facultad = '18 - 21',
  Recibido = '22 - 25',
  Adulto = '26 - 29',
  Viejo = '30 - 40',
  MuyViejo = '+40',
}

//Cuando se cambia algo en esta lista, asegurarse de cambiarlos en lambdas tambien
export enum Paises {
  Argentina = 'Argentina',
  Bolivia = 'Bolivia',
  Chile = 'Chile',
  Colombia = 'Colombia',
  CostaRica = 'Costa Rica',
  Cuba = 'Cuba',
  Ecuador = 'Ecuador',
  ElSalvador = 'El Salvador',
  España = 'España',
  Guatemala = 'Guatemala',
  Honduras = 'Honduras',
  Mexico = 'México',
  Nicaragua = 'Nicaragua',
  Panama = 'Panamá',
  Paraguay = 'Paraguay',
  Peru = 'Perú',
  RepublicaDominicana = 'República Dominicana',
  Uruguay = 'Uruguay',
  Venezuela = 'Venezuela',
  EstadosUnidos = 'United States',
  Canada = 'Canada',
  Inglaterra = 'England',
  Australia = 'Australia',
  NuevaZelanda = 'New Zealand',
  Irlanda = 'Ireland',
  Escocia = 'Scotland',
  Gales = 'Wales',
  Sudafrica = 'South Africa',
  Jamaica = 'Jamaica',
  Singapur = 'Singapore',
  Filipinas = 'Philippines',
  India = 'India',
}

export enum Iconos {
  ResponderChat = 'ResponderChat',
  Chat = 'hipchat',
  Instagram = 'Instagram',
}

export type ImageDimensions = {
  width: number;
  height: number;
};

export type AllowedLimitObject = {
  allowed: boolean;
  reason?: string;
};
