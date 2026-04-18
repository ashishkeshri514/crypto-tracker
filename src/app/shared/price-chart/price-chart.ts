import { Component, Input, OnChanges, SimpleChanges, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceHistory } from '../../models/crypto.interface';

declare var Chart: any;

@Component({
  selector: 'app-price-chart',
  imports: [CommonModule],
  templateUrl: './price-chart.html',
  styleUrl: './price-chart.scss'
})
export class PriceChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() priceHistory: PriceHistory | null = null;
  @Input() coinName = '';
  @Input() height = 400;
  
  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;
  
  private chart: any;

  ngAfterViewInit(): void {
    this.initializeChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['priceHistory'] && this.chart && this.priceHistory) {
      this.updateChart();
    }
  }

  private initializeChart(): void {
    // For now, we'll use a simple fallback since Chart.js isn't loaded
    // In a real application, you would include Chart.js via npm or CDN
    console.log('Chart.js not available, using fallback visualization');
    
    if (this.priceHistory && this.priceHistory.prices.length > 0) {
      console.log(`Price data available: ${this.priceHistory.prices.length} points`);
    }
    
    // TODO: Implement Chart.js integration
    // Uncomment the code below when Chart.js is properly installed
    
    /*
    if (typeof Chart === 'undefined') {
      console.warn('Chart.js not loaded, using simple chart visualization');
      return;
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: `${this.coinName} Price (USD)`,
          data: [],
          borderColor: '#667eea',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: '#667eea',
          pointHoverBorderColor: '#ffffff',
          pointHoverBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top' as const,
            labels: {
              color: '#2c3e50',
              font: {
                size: 12,
                weight: '600'
              }
            }
          },
          tooltip: {
            mode: 'index' as const,
            intersect: false,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleColor: '#ffffff',
            bodyColor: '#ffffff',
            borderColor: '#667eea',
            borderWidth: 1,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
              title: (context: any) => {
                const date = new Date(context[0].label);
                return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
              },
              label: (context: any) => {
                return `Price: $${context.parsed.y.toLocaleString()}`;
              }
            }
          }
        },
        scales: {
          x: {
            display: true,
            grid: {
              color: 'rgba(0, 0, 0, 0.1)'
            },
            ticks: {
              color: '#7f8c8d',
              maxTicksLimit: 8,
              callback: function(value: any, index: number) {
                const labels = this.chart?.data?.labels;
                if (labels && labels[index]) {
                  const date = new Date(labels[index] as number);
                  return date.toLocaleDateString();
                }
                return '';
              }
            }
          },
          y: {
            display: true,
            grid: {
              color: 'rgba(0, 0, 0, 0.1)'
            },
            ticks: {
              color: '#7f8c8d',
              callback: function(value: any) {
                return '$' + value.toLocaleString();
              }
            }
          }
        },
        interaction: {
          mode: 'nearest' as const,
          axis: 'x' as const,
          intersect: false
        }
      }
    });

    if (this.priceHistory) {
      this.updateChart();
    }
    */
  }

  private updateChart(): void {
    if (!this.chart || !this.priceHistory) return;

    const labels = this.priceHistory.prices.map(point => point.timestamp);
    const data = this.priceHistory.prices.map(point => point.price);

    this.chart.data.labels = labels;
    this.chart.data.datasets[0].data = data;
    this.chart.data.datasets[0].label = `${this.coinName} Price (USD)`;
    
    this.chart.update('none');
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  getMaxPrice(): number {
    if (!this.priceHistory || this.priceHistory.prices.length === 0) return 0;
    return Math.max(...this.priceHistory.prices.map(p => p.price));
  }

  getMinPrice(): number {
    if (!this.priceHistory || this.priceHistory.prices.length === 0) return 0;
    return Math.min(...this.priceHistory.prices.map(p => p.price));
  }
}
