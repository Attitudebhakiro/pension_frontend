import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Plan } from 'src/app/core/models/entities/entities';
import { PlanService } from 'src/app/core/services/plan-service';

@Component({
  selector: 'app-plan-component',
  imports: [CommonModule, FormsModule],
  templateUrl: './plan-component.html',
  styleUrl: './plan-component.scss',
})
export class PlanComponent implements OnInit {
  public Math = Math;

  allPlans: Plan[] = [];
  filteredPlans: Plan[] = [];
  pagedPlans: Plan[] = [];
  searchTerm = '';
  page = 0;
  size = 5;
  total = 0;
  loading = false;
  error?: string;

  constructor(
    private planService: PlanService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPlans();
  }

   loadPlans(): void {
      this.planService
        .getOrgPlans(0, this.size)
        .subscribe({
          next: res => {
            this.allPlans = res.data || [];
            this.total = this.allPlans.length;

            this.applySearch();
            this.cdr.markForCheck();
          },
          error: err => {
            console.error('Failed to load contributions', err);
            this.filteredPlans = [];
            this.pagedPlans = [];
            this.allPlans = [];
            this.total = 0;
      
          }
        });
    }

    nextPage(): void {
      const maxPage = Math.max(0, Math.ceil(this.filteredPlans.length / this.size) - 1);
      if (this.page < maxPage) {
        this.page++;
        this.updatePagedPlans();
      }
    }

    prevPage(): void {
      if (this.page > 0) {
        this.page--;
        this.updatePagedPlans;
      }
    }

     updatePagedPlans(): void {
      const start = this.page * this.size;
      this.pagedPlans = this.filteredPlans.slice(start, start + this.size);
    }

    applySearch(): void {
      const term = (this.searchTerm || '').trim().toLowerCase();

      if (!term) {
        this.filteredPlans = [...this.allPlans];
      } else {
        this.filteredPlans = this.allPlans.filter(e => {
          const name = (e.partnerName || '').toLowerCase();
         
          return name.includes(term) || name.includes(term);
        });
      }

      this.total = this.filteredPlans.length;
      this.page = 0;
      this.updatePagedPlans();
    }

    clearSearch(): void {
      this.searchTerm = '';
      this.applySearch();
    }

}
