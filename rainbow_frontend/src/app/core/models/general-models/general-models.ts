// --------------------------------------- User models ---------------------------------------
export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
  ORG_ADMIN = 'ORG_ADMIN'
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE'
}
export enum ProfileType {
    USER = 'USER',
    ORGANIZATION = 'ORGANIZATION'
}

export enum AuthType {
    EMAIL = 'EMAIL',
    PHONE_NUMBER = 'PHONE_NUMBER',

    EMAIL_OR_PHONE = 'EMAIL_OR_PHONE'
}

export enum SalutationType {
    MR = 'MR',
    MRS = 'MRS',
    MS = 'MS',
    DR = 'DR',
    MISS = 'MISS',
    PROF = 'PROF',

}

// --------------------------------------- Plan Models ---------------------------------------

export enum PensionType {
  RPF = 'RPF',
  IPP = 'IPP',
  VPOP = 'VPOP',
  SSPS = 'SSPS',
  NSSA = 'NSSA'
}

// --------------------------------------- Payment Models ---------------------------------------
export enum PaymentMethod {
  CASH = 'CASH',
  BANK = 'BANK',
  ECOCASH = 'ECOCASH',
  ZIMSWITCH = 'ZIMSWITCH',
  ONEMONEY = 'ONEMONEY',
  PAYNOW = 'PAYNOW'
}


export interface SelectOption<T> {
    label: string;
    value: T;
  }