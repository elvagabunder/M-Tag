import type { OnInit } from '@angular/core';
import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonSpinner,
  IonTitle, IonToolbar,
} from '@ionic/angular';

import { BadgeLigneComponent } from '../composants/badge-ligne.component';
import type { Arret, Ligne } from '../services/mtag';
import { Mtag } from '../services/mtag';

/** Les arrêts d'une ligne */
@Component({
  selector: 'app-ligne',
  templateUrl: 'ligne.page.html',
  styleUrls: ['ligne.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonList, IonItem,
    IonLabel, IonSpinner, RouterLink, BadgeLigneComponent,
  ],
})
export class LignePage implements OnInit {
  private mtag = inject(Mtag);

  readonly ligneId = input.required<string>(); // vient de l'URL

  readonly ligne = signal<Ligne | undefined>(undefined);
  readonly arrets = signal<Arret[]>([]);
  readonly erreur = signal('');

  ngOnInit(): void {
    this.mtag.getRoutes().subscribe({
      next: (lignes) => this.ligne.set(lignes.find((l) => l.id === this.ligneId())),
      error: (err) => console.error('Impossible de charger la ligne', err),
    });
    this.mtag.getArrets(this.ligneId()).subscribe({
      next: (arrets) => {
        this.arrets.set(arrets ?? []);
        if (!arrets?.length) this.erreur.set('Aucun arrêt pour cette ligne.');
      },
      error: () => this.erreur.set('Impossible de charger les arrêts.'),
    });
  }
}
