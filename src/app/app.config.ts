import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { CryptoService } from './service/crypto.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    CryptoService
  ]
};