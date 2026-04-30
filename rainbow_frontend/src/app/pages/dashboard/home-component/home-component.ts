import { ChangeDetectorRef, Component, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormBuilder, Validators,ReactiveFormsModule, FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { AuthService } from '../../../core/services/auth-service';
import { CommonModule } from '@angular/common';
import { CountryCode } from 'src/app/core/data-sources/CountryCode';
import { AddOrgEmployeeDto, AddPlanDto, PaymentDto } from 'src/app/core/models/dtos/add-record-dtos';
import { User, Quotation } from 'src/app/core/models/entities/entities';
import { PensionType, PaymentMethod } from 'src/app/core/models/general-models/general-models';
import { QuotationResponse } from 'src/app/core/models/response/response';
import { CountryCodeService } from 'src/app/core/services/country-code.service';
import { DashboardService } from 'src/app/core/services/dashboard-service';
import { PhoneFormatPipe } from 'src/app/core/pipes/phone-format-pipe';



@Component({
  selector: 'app-home-component',
  imports: [ReactiveFormsModule, BrowserModule, CommonModule, FormsModule, PhoneFormatPipe,
],
  templateUrl: './home-component.html',
  styleUrl: './home-component.scss',
})
export class HomeComponent {
@Output() add = new EventEmitter<AddOrgEmployeeDto>();

  form: FormGroup;
  showModal = false;
  submitted = false;
  countryCodes: CountryCode[] = [];
  employees: AddOrgEmployeeDto[] = [];
  private NAME_REGEX = /^[a-zA-Z_ ]*$/;

  public Math = Math;
  employz: User[] = [];
  allEmployzForStats: User[] = [];
  filteredEmployz: User[] = [];
  pagedEmployz: User[] = [];
  searchTerm = '';
  page = 0;
  size = 5;
  maxRecords = 5000;
  backendPageSize = 500;
  total = 0;

  // simple stats
  totalEmployees = 0;
  maleCount = 0;
  femaleCount = 0;
  rolesCount: Record<string, number> = {};

  // employee graph state
  employeeChart: { label: string; value: number }[] = [];
  chartMax = 1;

  constructor(
    private fb: FormBuilder,
    private authServince: AuthService,
    private cdr: ChangeDetectorRef,
    private countryService: CountryCodeService,
    private dashboardService: DashboardService
  ) {
    this.countryCodes = this.countryService.getAll();
    this.loadEmployees();

 
  }
  // ...existing code...
  openModal(): void {
    this.showModal = true;
    this.submitted = false;
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  closeModal(): void {
    this.showModal = false;
    this.form.reset();
    this.submitted = false;
  }

 

  // helper for template
  control(name: string) {
    return this.form.get(name);
  }

  // keep only digits and limit to 9
  formatPhone(event: Event) {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 9);
    input.value = digits;
    this.form.get('phoneNumber')?.setValue(digits, { emitEvent: false });
  }

    // ...existing code...

      loadEmployees(): void {
      this.dashboardService
        .getOrganizationEmployees(0, this.maxRecords, this.maxRecords, this.backendPageSize)
        .subscribe({
          next: res => {
            this.allEmployzForStats = res.content || [];
            this.total = this.allEmployzForStats.length;

            this.applySearch();
            this.computeStats();
            this.cdr.markForCheck();
          },
          error: err => {
            console.error('Failed to load employees', err);
            this.filteredEmployz = [];
            this.pagedEmployz = [];
            this.allEmployzForStats = [];
            this.total = 0;
            this.computeStats();
          }
        });
    }

  nextPage(): void {
      const maxPage = Math.max(0, Math.ceil(this.filteredEmployz.length / this.size) - 1);
      if (this.page < maxPage) {
        this.page++;
        this.updatePagedEmployees();
      }
    }

    prevPage(): void {
      if (this.page > 0) {
        this.page--;
        this.updatePagedEmployees();
      }
    }
    updatePagedEmployees(): void {
      const start = this.page * this.size;
      this.pagedEmployz = this.filteredEmployz.slice(start, start + this.size);
    }


applySearch(): void {
      const term = (this.searchTerm || '').trim().toLowerCase();

      if (!term) {
        this.filteredEmployz = [...this.allEmployzForStats];
      } else {
        this.filteredEmployz = this.allEmployzForStats.filter(e => {
          const name = (e.name || '').toLowerCase();
          const idNumber = (e.idNumber || '').toLowerCase();

          return name.includes(term) || idNumber.includes(term);
        });
      }

      this.total = this.filteredEmployz.length;
      this.page = 0;
      this.updatePagedEmployees();
    }

clearSearch(): void {
  this.searchTerm = '';
  this.applySearch();
}

computeStats(): void {
  const statsSource = this.allEmployzForStats;

  this.totalEmployees = this.total;
  this.maleCount = statsSource.filter(e => e.gender === 'MALE').length;
  this.femaleCount = statsSource.filter(e => e.gender === 'FEMALE').length;

  this.rolesCount = {};
  statsSource.forEach(e => {
    const r = e.role ?? 'UNKNOWN';
    this.rolesCount[r] = (this.rolesCount[r] || 0) + 1;
  });

  this.employeeChart = [
    { label: 'Total Employees', value: this.totalEmployees || 0 },
    { label: 'Male', value: this.maleCount },
    { label: 'Female', value: this.femaleCount },
    { label: 'Org Admins', value: this.rolesCount['ORG_ADMIN'] || 0 }
  ];

  this.chartMax = Math.max(1, ...this.employeeChart.map(item => item.value));
}

getChartWidth(value: number): number {
  return (value / this.chartMax) * 100;
}

trackByChartLabel(index: number, item: { label: string; value: number }): string {
  return item.label;
}

getEmployeePieStyle(): { [key: string]: string } {
  const total = this.employeeChart.reduce((sum, item) => sum + item.value, 0);

  if (!total) {
    return {
      background: 'conic-gradient(#e9ecef 0deg 360deg)'
    };
  }

  let currentAngle = 0;
  const segments = this.employeeChart.map(item => {
    const angle = (item.value / total) * 360;
    const start = currentAngle;
    const end = currentAngle + angle;
    currentAngle = end;

    return `${this.getEmployeePieColor(item.label)} ${start}deg ${end}deg`;
  });

  return {
    background: `conic-gradient(${segments.join(', ')})`
  };
}

getEmployeePieColor(label: string): string {
  switch (label) {
    case 'Male':
      return '#0d6efd';
    case 'Female':
      return '#d63384';
    case 'Employees':
      return '#198754';
    case 'Org Admins':
      return '#fd7e14';
    default:
      return '#6c757d';
  }
}



  // Quotation modal state
showQuoteModal = false;
selectedCurrency: string | null = null;
quoteResult: {
  totalFeeUSD?: number;
  totalFeeZWG?: number;
  totalFee?: number;
  count?: number;
  raw?: any;
} = {};
paymentDto: PaymentDto[] = [];

// available currencies (adjust if backend supports more)
currencies = ['USD', 'ZWG'];

// ...existing constructor & methods...

openQuoteModal(): void {
  this.selectedCurrency = null;
  this.quoteResult = {};
  this.showQuoteModal = true;
}

closeQuoteModal(): void {
  this.showQuoteModal = false;
}

private getSelectedTotalFee(raw: QuotationResponse): number {
  return this.selectedCurrency === 'ZWG'
    ? (raw.totalFeeZWG ?? 0)
    : (raw.totalFeeUSD ?? 0);
}

fetchQuotation(): void {
  if (!this.selectedCurrency) {
    return;
  }

  this.dashboardService.getOrgQuote(this.selectedCurrency).subscribe({
    next: (res: QuotationResponse | any) => {
      const totalFeeUSD = res?.totalFeeUSD ?? res?.total_fee_usd ?? 0;
      const totalFeeZWG = res?.totalFeeZWG ?? res?.total_fee_zwg ?? 0;
      const totalFee = this.selectedCurrency === 'ZWG' ? totalFeeZWG : totalFeeUSD;
      const count = Array.isArray(res?.quotations)
        ? res.quotations.length
        : (res?.count ?? res?.quotationsCount ?? 0);

      this.quoteResult = {
        totalFeeUSD,
        totalFeeZWG,
        totalFee,
        count,
        raw: res
      };

      console.log('Quotation response:', res);
      this.cdr.detectChanges();
    },
    error: err => {
      console.error('Failed to fetch quotation', err);
      this.quoteResult = { raw: err };
    }
  });
}

// make payment based on quotation
payWithPaynow(): void {
  if (!this.quoteResult?.raw) {
    console.warn('No quotation available to pay.');
    return;
  }

  const raw: QuotationResponse = this.quoteResult.raw;
  const quotations: Quotation[] = raw.quotations ?? [];

  if (!quotations.length) {
    console.warn('No quotations available to pay.');
    return;
  }

  const totalFee = this.getSelectedTotalFee(raw);

  const payments: PaymentDto[] = quotations.map(q => ({
    memberEmail: q.memberEmail ?? '',
    partnerName: q.partnerName ?? '',
    pensionType: q.pensionType ?? PensionType.RPF,
    currency: this.selectedCurrency ?? q.currency ?? 'USD',
    employerContribution: q.employerContribution ?? 0,
    employeeContribution: q.employeeContribution ?? 0,
    totalAmount: q.totalAmount ?? 0,
    totalFee: totalFee,
    returnUrl: 'http://localhost:4200/payment/success',
    paymentMethod: PaymentMethod.PAYNOW
  }));

  this.paymentDto = payments;
  console.log('Built paymentDto for Paynow:', this.paymentDto);

  this.dashboardService.makePayment(this.paymentDto).subscribe({
    next: (res) => {
      console.log('makePayment response:', res);
      if (res?.redirectURL) {
        window.open(res.redirectURL, '_blank');
      }
    },
    error: (err) => {
      console.error('makePayment error:', err);
      alert('Payment submission failed');
    }
  });
}



}
