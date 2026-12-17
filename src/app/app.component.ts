import { Component } from '@angular/core';
import {
  IonApp, IonContent, IonHeader, IonItem, IonLabel, IonList, IonMenu, IonRouterOutlet, IonTitle,
  IonToolbar,
} from '@ionic/angular';

const SITE = 'https://pass.mobilites-m.fr';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [
    IonApp, IonRouterOutlet, IonMenu, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonLabel,
  ],
})
export class AppComponent {
  // Mêmes rubriques que la vraie appli : les liens ouvrent le site officiel
  readonly menu = [
    {
      titre: 'Transport en commun',
      liens: [
        { nom: 'Mes titres', url: `${SITE}/mywallet/wallet/` },
        { nom: 'Boutique', url: `${SITE}/mywallet/shop/` },
        { nom: 'Mes achats', url: `${SITE}/mywallet/orders` },
        { nom: 'Mes cartes Oùra', url: `${SITE}/mywallet/oura` },
      ],
    },
    {
      titre: 'Info trafic',
      liens: [
        { nom: 'Toutes les perturbations', url: `${SITE}/perturbations/bus-tram/` },
        { nom: 'État du trafic routier', url: `${SITE}/etatdutrafic/` },
        { nom: "Qualité de l'air", url: `${SITE}/atmo/` },
      ],
    },
    {
      titre: 'Assistance',
      liens: [
        { nom: 'Foire aux questions', url: `${SITE}/mypass/help/faq/` },
        { nom: 'Mentions légales', url: `${SITE}/informations/` },
        { nom: 'Contactez-nous', url: `${SITE}/mypass/help/contact/` },
      ],
    },
  ];
}
