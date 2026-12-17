import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonButtons, IonContent, IonHeader, IonMenuButton, IonTitle, IonToolbar } from '@ionic/angular';

import { BadgeLigneComponent } from '../composants/badge-ligne.component';
import { RechercheLieuComponent } from '../composants/recherche-lieu.component';
import type { Lieu, Ligne } from '../services/mtag';
import { CATEGORIES, Mtag } from '../services/mtag';

@Component({
  selector: 'app-horaires',
  templateUrl: 'horaires.page.html',
  styleUrls: ['horaires.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton,
    RouterLink, BadgeLigneComponent, RechercheLieuComponent,
  ],
})
export class HorairesPage {
  private mtag = inject(Mtag);
  private router = inject(Router);
  private lignes = signal<Ligne[]>([]);

  readonly erreur = signal('');
  readonly groupes = computed(() =>
    CATEGORIES.map((c) => ({
      nom: c.nom,
      lignes: this.lignes().filter((l) => c.types.includes(l.type)),
    })).filter((groupe) => groupe.lignes.length),
  );

  constructor() {
    this.mtag.getRoutes().subscribe({
      next: (lignes) => this.lignes.set(lignes),
      error: () => this.erreur.set('Impossible de charger les lignes.'),
    });
  }

  ouvrirArret(lieu: Lieu | null): void {
    if (!lieu?.codeArret) return;
    this.router.navigate(['/tabs/horaires/arret', lieu.codeArret], { queryParams: { nom: lieu.nom } });
  }
}
