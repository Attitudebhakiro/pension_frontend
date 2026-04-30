import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { AssessmentService } from './pages/assess/assessment-service';
import { inject } from '@angular/core';

export const assessmentGuard: CanActivateFn =
  (route: ActivatedRouteSnapshot) => {

    const accessService = inject(AssessmentService);
    const router = inject(Router);

    const section = route.paramMap.get('section');

    if (!section || !accessService.canAccess(section)) {
      router.navigate(['/dashboard']); // or wherever you want
      return false;
    }

    return true;
};
