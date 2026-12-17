import { DatePipe, DecimalPipe, formatDate } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import {
  IonAccordion, IonAccordionGroup, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonInput,
  IonItem, IonLabel, IonMenuButton, IonSelect, IonSelectOption, IonSpinner, IonTitle, IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { navigate, swapVertical, walk } from 'ionicons/icons';

import { BadgeLigneComponent } from '../composants/badge-ligne.component';
import { RechercheLieuComponent } from '../composants/recherche-lieu.component';
import type { Lieu, Trajet } from '../services/mtag';
import { Mtag } from '../services/mtag';

@Component({
  selector: 'app-itineraire',
  templateUrl: 'itineraire.page.html',
  styleUrls: ['itineraire.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton, IonButton, IonIcon,
    IonInput, IonSelect, IonSelectOption, IonSpinner, IonAccordionGroup, IonAccordion, IonItem,
    IonLabel, DatePipe, DecimalPipe, BadgeLigneComponent, RechercheLieuComponent,
  ],
})
export class ItinerairePage {
  private mtag = inject(Mtag);

  readonly depart = signal<Lieu | null>(null);
  readonly arrivee = signal<Lieu | null>(null);
  readonly date = signal(formatDate(new Date(), 'yyyy-MM-dd', 'en'));
  readonly heure = signal(formatDate(new Date(), 'HH:mm', 'en'));
  readonly arriverAvant = signal(false);

  readonly pret = computed(() => !!(this.depart() && this.arrivee() && this.date() && this.heure()));

  readonly trajets = signal<Trajet[]>([]);
  readonly chargement = signal(false);
  readonly message = signal('');
  // Noms au moment de la recherche : les champs peuvent changer ensuite
  readonly nomDepart = signal('');
  readonly nomArrivee = signal('');

  constructor() {
    addIcons({ navigate, swapVertical, walk });
  }

  inverser(): void {
    const ancienDepart = this.depart();
    this.depart.set(this.arrivee());
    this.arrivee.set(ancienDepart);
  }

  rechercher(): void {
    const depart = this.depart();
    const arrivee = this.arrivee();
    if (!depart || !arrivee) return;

    this.nomDepart.set(depart.nom);
    this.nomArrivee.set(arrivee.nom);
    this.trajets.set([]);
    this.message.set('');
    this.chargement.set(true);

    this.mtag
      .chercherTrajets(depart, arrivee, this.date(), this.heure(), this.arriverAvant())
      .subscribe({
        next: (trajets) => {
          this.trajets.set(trajets);
          if (!trajets.length) this.message.set('Aucun trajet trouvé.');
          this.chargement.set(false);
        },
        error: (err: Error) => {
          // Message de l'API (ex : destination trop proche) ou panne réseau
          this.message.set(err.name === 'HttpErrorResponse' ? 'Impossible de chercher un trajet.' : err.message);
          this.chargement.set(false);
        },
      });
  }

  duree(secondes: number): string {
    const minutes = Math.max(1, Math.round(secondes / 60));
    if (minutes < 60) return `${minutes} min`;
    return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
  }
}
