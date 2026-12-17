import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Service()
export class Mtag {
    private http = inject(HttpClient);

    getRoutes() {
        return this.http.get<any[]>('https://data.mobilites-m.fr/api/routers/default/index/routes');
    }
}
