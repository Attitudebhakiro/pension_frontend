import { Gender, PaymentMethod, PensionType, Role } from "../general-models/general-models";

// --------------------------------------- User Dtos ---------------------------------------
export class AddUserDto {
  name: string = '';
  msisdn: string = '';
  email: string = '';
  password: string = '';
  role: Role | null = null;
  organizationName: string = '';
  idNumber: string = '';
  dob: string = '';
  gender: Gender | null = null;
  title: string = '';
}

export class LoginDto {
  username: string = '';
  password: string = '';
}

export class AddOrgEmployeeDto {
  name: string = '';
  msisdn: string = '';
  email: string = '';
  role: Role | null = null;
  idNumber: string = '';
  dob: string = '';
  gender: Gender | null = null;
}

// --------------------------------------- Plan Dtos ---------------------------------------

export class AddPlanDto {
  memberEmail: string = '';
  partnerName: string = '';
  organizationName: string = '';
  organizationReference: string = '';
  pensionType: PensionType | null = null;
  personal: boolean | null = null;
}

// --------------------------------------- Payment Dtos ---------------------------------------
export class PaymentDto {
  memberEmail: string = '';
  partnerName: string = '';
  pensionType: PensionType | null = null;
  currency: string = '';
  employerContribution: number | null = null;
  employeeContribution: number | null = null;
  totalAmount: number | null = null;
  totalFee: number | null = null;
  returnUrl: string = '';
  paymentMethod: PaymentMethod | null = null;
}

// --------------------------------------- Employment Dtos ---------------------------------------
export class AddEmploymentDto {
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
}