// angular import
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Project import
import { AdminLayout } from './theme/layouts/admin-layout/admin-layout.component';
import { GuestLayoutComponent } from './theme/layouts/guest-layout/guest-layout.component';
import { AuthGuard } from './auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: AdminLayout,
    children: [
      {
        path: '',
        redirectTo: '/login',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/home-component/home-component').then((c)=>c.HomeComponent),canActivate: [AuthGuard]
    
      },
      {
        path: 'payment/success',
        loadComponent: () => import('./pages/payments/payment-component/payment-component').then((c)=>c.PaymentComponent),canActivate: [AuthGuard]
    
      },
        {
        path: 'contributions',
        loadComponent: () => import('./pages/contribution/contribution-component/contribution-component').then((c)=>c.ContributionComponent),canActivate: [AuthGuard]

      },
      {
        path: 'plans',
        loadComponent: () => import('./pages/plan/plan-component/plan-component').then((c)=>c.PlanComponent),canActivate: [AuthGuard]

      },
      
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile-component/profile-component').then((c) => c.ProfileComponent),canActivate: [AuthGuard]
      },
       {
        path: 'employees',
        loadComponent: () => import('./pages/employees-component/employees-component').then((c) => c.EmployeesComponent),canActivate: [AuthGuard]
      },
        {
        path: 'employment',
        loadComponent: () => import('./pages/employment-component/employment-component').then((c) => c.EmploymentComponent),canActivate: [AuthGuard]
      },
  
      // {
      //   path: 'typography',
      //   loadComponent: () => import('./pm/component/basic-component/typography/typography.component').then((c) => c.TypographyComponent)
      // },
      
      // {
      //   path: 'color',
      //   loadComponent: () => import('./pm/component/basic-component/color/color.component').then((c) => c.ColorComponent)
      // },
      // {
      //   path: 'sample-page',
      //   loadComponent: () => import('./pm/others/sample-page/sample-page.component').then((c) => c.SamplePageComponent)
      // }
    ]
  },
  {
    path: '',
    component: GuestLayoutComponent,
    children: [
      {
        path: 'login',
        loadComponent: () => import('./pages/auth/authentication/auth-login/auth-login.component').then((c) => c.AuthLoginComponent)
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./pages/auth/authentication/auth-register/auth-register.component').then((c) => c.AuthRegisterComponent)
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
