import { Contribution, Employment, Plan, Quotation, User } from "../entities/entities"
// profile
export interface LoginResponse{
    code: string
    username: string
    token: string
}

export interface RegisterResponse{
    code: string
    message: string
}

export interface UserResponse{
    code:string
    user: User
}

export interface UpdateProfileResponse{
    code:string
    message:string
}

//Contribution

export interface ContributionResponse {
  data: Contribution[];
  totalPages: number;
  totalObjects: number;
  currentPage: number;
  pageSize: number;
}




// Quotation
export interface QuotationResponse{
    code: string;
    totalFee:number
    quotations: Quotation[]

}

export interface QuotationResponse{
    code: string;
    totalFeeUSD:number;
    totalFeeZWG: number;
    quotations: Quotation[]

}




// Plan
export interface PlanResponse{
  code: string;
  plans: Plan[];
}

export interface PlanResponse{
  data: Plan[];
  totalPages: number;
  totalObjects: number;
  currentPage: number;
  pageSize: number;
}
export interface AddPlansResponse {
  code: string;
  plans: PlanResult[];
}
export interface PlanResult {
  message: string;
  memberEmail: string;
}





// Employees
export interface AddEmployeesResponseItem {
  message: string;
  email: string;
}

export interface AddEmployeesResponse {
  code: string;
  employees: AddEmployeesResponseItem[];
}



// Payment
export interface UpdatePaymentResponse{
    code: string;
    message: string;
}

export interface MakePaymentResponse {
  id: number;
  paid: boolean;
  paymentReference: string;
  redirectURL: string;
  requestSuccess: boolean;
}

// Employment
export interface EmploymentResponse {
  data: Employment[];
  totalPages: number;
  totalObjects: number;
  currentPage: number;
  pageSize: number;
}

export interface AddEmploymentResponse {
  errorDetails: EmploymentResultItem[];
  failureCount: number;
  successDetails: EmploymentResultItem[];
  code: string;
  successCount: number;
  message: string;
}

export interface EmploymentResultItem {
  email: string;
  message: string;
}





