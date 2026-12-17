import { Component, input } from '@angular/core';
import { IonButtons, IonContent, IonHeader, IonMenuButton, IonTitle, IonToolbar } from '@ionic/angular';

/** Page d'attente pour les onglets pas encore développés (Services, Favoris) */
@Component({
  selector: 'app-a-venir',
  templateUrl: 'a-venir.page.html',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton],
})
export class AVenirPage {
  readonly titre = input<string>(); // vient de "data" dans tabs.routes.ts
}
