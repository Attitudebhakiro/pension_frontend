import { Role, Gender, PensionType } from "../general-models/general-models";
// --------------------------------------- User Entities ---------------------------------------
export class User {
  name: string = '';
  msisdn: string = '';
  country: string = '';
  idNumber: string = '';
  address: string = '';
  email: string = '';
  role: Role | null = null;
  gender: Gender | null = null;
  partnerReference: string = '';
  joinDate: string = '';
}




// --------------------------------------- Plan Entities ---------------------------------------
export class Plan {
  id: number | null = null;
  memberEmail: string = '';
  partnerName: string = '';
  organizationName: string = '';
  organizationReference: string = '';
  pensionType: PensionType | null = null;
  personal: boolean | null = null;
  engaged: boolean | null = null;
}

// --------------------------------------- Quotation Entities ---------------------------------------
export class Quotation {
  memberEmail: string = '';
  partnerName: string = '';
  organizationName: string = '';
  organizationReference: string = '';
  pensionType: PensionType | null = null;
  currency: string = '';
  employerContribution: number | null = null;
  employeeContribution: number | null = null;
  totalAmount: number | null = null;
}

// --------------------------------------- Contribution Entities ---------------------------------------

export class Contribution {
  id: number | null = null;
  contributionReference: string = '';
  paymentReference: string = '';
  gatewayReference: string = '';
  memberEmail: string = '';
  partnerName: string = '';
  organizationName: string = '';
  organizationReference: string = '';
  pensionType: PensionType | null = null;
  currency: string = '';
  employerContribution: number | null = null;
  employeeContribution: number | null = null;
  totalAmount: number | null = null;
  contributionMonth: string = '';
  createdAt: string = '';
  updatedAt: string = '';
}

// --------------------------------------- Employment Entities ---------------------------------------

export class Employment {
  id: number | null = null;
  employeeEmail: string = '';
  employeeName: string = '';
  companyName: string = '';
  occupation: string = '';
  startDate: string = '';
  endDate: string = '';
  currency: string = '';
  salary: number | null = null;
  employmentType: string = '';
  current: boolean | null = null;
  createdAt: string = '';
  updatedAt: string = '';
}

export class Country {
    id?: number | undefined | null
    name: string = ''
    isoCode: string = ''
    unicode: string = ''
    image: string = ''
    emoji: string = ''
    phoneCode?: string = ''
    provinces: Province[] = []
    createdAt?: string = ''
    updatedAt?: string = ''
    sendingReasons?: SendingReason[] = []
}

export class SendingReason {
    id: number = 0
    uuid: string | null = ''
    title: string = ''
    code: string = ''
    // countryId: number | null | undefined
    createdAt?: string | null
    updatedAt?: string | null
}

export class Province {
    id: number = 0
    name: string = ''
    createdAt: string = ''
    updatedAt: string = ''
}
