import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

@Injectable({
providedIn: 'root',
})
export class CryptoService {
private socket!: WebSocket;
private priceSubject = new Subject<any>();

constructor() {}

connect(assets: string[]): Observable<any> {
    if (this.socket) {
    this.socket.close();
    }

    const query = assets.join(',');
    this.socket = new WebSocket(`wss://ws.coincap.io/prices?assets=${query}`);

    this.socket.onmessage = (event: MessageEvent) => {
    this.priceSubject.next(JSON.parse(event.data));
    };

    return this.priceSubject.asObservable();
}

disconnect(): void {
    if (this.socket) {
    this.socket.close();
    }
}
}
