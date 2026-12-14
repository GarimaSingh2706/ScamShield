import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Search, History as HistoryIcon, Filter, ArrowRight } from 'lucide-angular';
import { SCAN_SERVICE } from '../../core/services/scan.service';
import { ScanSummary, ScanType, RiskLevel } from '../../core/models/scan.models';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { ScanHistoryTableComponent } from '../../shared/components/scan-history-table/scan-history-table.component';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';

@Component({
  selector: 'app-history',
  imports: [IconComponent,
    CommonModule,
    FormsModule,
    RouterLink,
    PageHeaderComponent,
    ScanHistoryTableComponent,
    LoadingStateComponent,
    EmptyStateComponent,
    ErrorStateComponent
  ],
  templateUrl: './history.component.html',
  styleUrl: './history.component.scss',
})
export class HistoryComponent implements OnInit {
  private scanService = inject(SCAN_SERVICE);

  allScans = signal<ScanSummary[]>([]);
  loading = signal(true);
  error = signal(false);
  errorMessage = signal('');

  searchTerm = signal('');
  typeFilter = signal<ScanType | 'ALL'>('ALL');
  riskFilter = signal<RiskLevel | 'ALL'>('ALL');

  searchIcon = Search;
  historyIcon = HistoryIcon;
  filterIcon = Filter;
  arrowRightIcon = ArrowRight;

  filteredScans = computed<ScanSummary[]>(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const type = this.typeFilter();
    const risk = this.riskFilter();

    return this.allScans().filter((scan) => {
      if (type !== 'ALL' && scan.type !== type) return false;
      if (risk !== 'ALL' && scan.riskLevel !== risk) return false;
      if (term) {
        const summaryMatch = scan.summary.toLowerCase().includes(term);
        const typeMatch = scan.type.toLowerCase().includes(term);
        const riskMatch = scan.riskLevel.toLowerCase().includes(term);
        if (!summaryMatch && !typeMatch && !riskMatch) return false;
      }
      return true;
    });
  });

  hasActiveFilters = computed(
    () =>
      this.searchTerm().trim() !== '' ||
      this.typeFilter() !== 'ALL' ||
      this.riskFilter() !== 'ALL',
  );

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    this.loading.set(true);
    this.error.set(false);
    this.scanService.getHistory().subscribe({
      next: (data) => {
        this.allScans.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.userMessage ?? 'Unable to load scan history.');
        this.error.set(true);
        this.loading.set(false);
      },
    });
  }

  onSearch(value: string) {
    this.searchTerm.set(value);
  }

  onTypeChange(value: ScanType | 'ALL') {
    this.typeFilter.set(value);
  }

  onRiskChange(value: RiskLevel | 'ALL') {
    this.riskFilter.set(value);
  }

  clearFilters() {
    this.searchTerm.set('');
    this.typeFilter.set('ALL');
    this.riskFilter.set('ALL');
  }
}
