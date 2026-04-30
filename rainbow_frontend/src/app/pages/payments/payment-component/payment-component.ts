import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth-service';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CountryCodeService } from 'src/app/core/services/country-code.service';
import { UpdatePaymentResponse } from 'src/app/core/models/response/response';
import { DashboardService } from 'src/app/core/services/dashboard-service';

@Component({
  selector: 'app-payment-component',
  imports: [
    CommonModule
  ],
  templateUrl: './payment-component.html',
  styleUrl: './payment-component.scss',
})
export class PaymentComponent implements OnInit {
   paymentReference: string | null = null;
   statusMessage = '';

   constructor(
    private fb: FormBuilder,
    private authServince: AuthService,
    private cdr: ChangeDetectorRef,
    private countryService: CountryCodeService,
    private dashboardService: DashboardService,
    private route: ActivatedRoute,
     private router: Router
  ) {}
  
   ngOnInit(): void {
    // decode paymentReference from query params
    this.paymentReference = this.route.snapshot.queryParamMap.get('paymentReference');

    if (!this.paymentReference) {
      this.statusMessage = 'No payment reference found in URL.';
      // redirect after short delay
      setTimeout(() => this.router.navigate(['/contributions']).catch(() => this.router.navigate(['/'])), 1500);
      return;
    }

    this.statusMessage = 'Submitting payment update...';

    this.dashboardService.updatePayment(this.paymentReference).subscribe({
      next: (res: UpdatePaymentResponse | any) => {
        console.log('updatePayment response:', res);

        // Accept common success shapes: code === '200' OR requestSuccess === true OR paid === true
        const ok =
          res?.code === '200'
        if (ok) {
          // sequential popups as requested
          window.alert('Payment was successful.');
          window.alert('Contribution premium processed.');

          // navigate to contributions
          this.router.navigate(['/contributions']).catch(() => this.router.navigate(['/']));
        } else {
          window.alert('Payment update failed...');
          this.statusMessage = 'Payment update failed.';
          // still redirect after short delay
          setTimeout(() => this.router.navigate(['/dashboard']).catch(() => this.router.navigate(['/'])), 2000);
        }
      },
      error: (err) => {
        console.error('updatePayment error:', err);
        window.alert('Failed to verify payment.');
        this.statusMessage = 'Payment verification failed.';
        setTimeout(() => this.router.navigate(['/dashboard']).catch(() => this.router.navigate(['/'])), 2000);
      }
    });
  }

}
