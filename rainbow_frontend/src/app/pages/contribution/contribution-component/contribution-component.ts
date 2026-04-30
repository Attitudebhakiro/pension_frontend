import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Contribution } from 'src/app/core/models/entities/entities';
import { ContributionService } from 'src/app/core/services/contribution-service';

@Component({
  selector: 'app-contribution-component',
  imports: [CommonModule, FormsModule],
  templateUrl: './contribution-component.html',
  styleUrl: './contribution-component.scss',
})
export class ContributionComponent implements OnInit {
  allContributions: Contribution[] = [];
  filteredContributions: Contribution[] = [];
  pagedContributions: Contribution[] = [];
  searchTerm = '';
  page = 0;
  size = 5; // maximum 5 rows per page
  maxRecords = 5000;
  backendPageSize = 5000;
  total = 0;
  public Math = Math;

  constructor(
    private contributionService: ContributionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadContributions();
  }

  loadContributions(): void {
      this.contributionService
        .getContributions(0, this.maxRecords, this.maxRecords, this.backendPageSize)
        .subscribe({
          next: res => {
            this.allContributions = res.data || [];
            this.total = this.allContributions.length;

            this.applySearch();
            this.cdr.markForCheck();
          },
          error: err => {
            console.error('Failed to load contributions', err);
            this.filteredContributions = [];
            this.pagedContributions = [];
            this.allContributions = [];
            this.total = 0;
      
          }
        });
    }

    nextPage(): void {
      const maxPage = Math.max(0, Math.ceil(this.filteredContributions.length / this.size) - 1);
      if (this.page < maxPage) {
        this.page++;
        this.updatePagedContributions;
      }
    }

    prevPage(): void {
      if (this.page > 0) {
        this.page--;
        this.updatePagedContributions();
      }
    }

     updatePagedContributions(): void {
      const start = this.page * this.size;
      this.pagedContributions = this.filteredContributions.slice(start, start + this.size);
    }

    applySearch(): void {
      const term = (this.searchTerm || '').trim().toLowerCase();

      if (!term) {
        this.filteredContributions = [...this.allContributions];
      } else {
        this.filteredContributions = this.allContributions.filter(e => {
          const name = (e.partnerName || '').toLowerCase();
         
          return name.includes(term) || name.includes(term);
        });
      }

      this.total = this.filteredContributions.length;
      this.page = 0;
      this.updatePagedContributions();
    }

    clearSearch(): void {
      this.searchTerm = '';
      this.applySearch();
    }
}
