import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CryptoService } from '../../service/crypto.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  assetList: string[] = [];
  prices: any = {};
  prevPrices: any = {};
  flashClasses: any = {};
  newAsset: string = '';
  isOnline: boolean = false;
  private subscription!: Subscription;

  constructor(
    private cryptoService: CryptoService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const savedAssets = localStorage.getItem('myCryptoList');
    if (savedAssets) {
      this.assetList = JSON.parse(savedAssets);
    } else {
      this.assetList = ['bitcoin', 'ethereum'];
    }
    this.startConnection();
  }

  startConnection(): void {
    if (this.subscription) this.subscription.unsubscribe();
    
    this.subscription = this.cryptoService.connect(this.assetList).subscribe({
      next: (data: any) => {
        this.isOnline = true;
        Object.keys(data).forEach(coin => {
          if (this.prices[coin] !== data[coin]) {
            this.flashClasses[coin] = data[coin] > (this.prices[coin] || 0) ? 'flash-up' : 'flash-down';
            this.prevPrices[coin] = this.prices[coin] || data[coin];
            this.prices[coin] = data[coin];

            setTimeout(() => {
              this.flashClasses[coin] = '';
              this.cdr.detectChanges();
            }, 600);
          }
        });
        this.cdr.detectChanges();
      },
      error: () => {
        this.isOnline = false;
        this.cdr.detectChanges();
      },
      complete: () => {
        this.isOnline = false;
        this.cdr.detectChanges();
      }
    });
  }

  addCrypto(): void {
    const asset = this.newAsset.trim().toLowerCase();
    if (asset && !this.assetList.includes(asset)) {
      this.assetList.push(asset);
      this.prices[asset] = 0;
      this.newAsset = '';
      this.saveToLocal();
      this.startConnection();
    }
  }

  removeCrypto(asset: string): void {
    this.assetList = this.assetList.filter(a => a !== asset);
    delete this.prices[asset];
    this.saveToLocal();
    this.startConnection();
  }

  private saveToLocal(): void {
    localStorage.setItem('myCryptoList', JSON.stringify(this.assetList));
  }

  ngOnDestroy(): void {
    if (this.subscription) this.subscription.unsubscribe();
    this.cryptoService.disconnect();
  }

  getPriceClass(coin: string): string {
    const current = parseFloat(this.prices[coin]);
    const previous = parseFloat(this.prevPrices[coin]);
    if (!current || !previous || current === previous) return 'text-white';
    return current > previous ? 'text-success-custom' : 'text-danger-custom';
  }
}