import { Component, inject } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton,
} from '@ionic/angular';
import { ExploreContainerComponent } from '../explore-container/explore-container.component';

import { Mtag } from '../services/mtag';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton,
    ExploreContainerComponent,
  ],
})
export class Tab1Page {

  private mtag = inject(Mtag);

  constructor() {
    this.mtag.getRoutes().subscribe((routes) => {
      console.log('Routes:', routes);
    });
  }
}