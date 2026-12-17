import { formatDate } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import {
  IonBackButton, IonButtons, IonContent, IonHeader, IonSpinner, IonTitle, IonToolbar,
} from '@ionic/angular';

import { BadgeLigneComponent } from '../composants/badge-ligne.component';
import type { Ligne, Passages } from '../services/mtag';
import { Mtag } from '../services/mtag';

/** Les prochains passages à un arrêt */
@Component({
  selector: 'app-arret',
  templateUrl: 'arret.page.html',
  styleUrls: ['arret.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonSpinner,
    BadgeLigneComponent,
  ],
})
export class ArretPage {
  private mtag = inject(Mtag);
  private minuteur?: ReturnType<typeof setInterval>;

  readonly code = input.required<string>(); // vient de l'URL
  readonly nom = input<string>(); // vient de l'URL (?nom=...)

  private lignes = signal<Ligne[]>([]);
  private horaires = signal<Passages[]>([]);
  readonly chargement = signal(true);
  readonly erreur = signal('');

  readonly directions = computed(() => this.regrouper(this.horaires(), this.lignes()));

  constructor() {
    this.mtag.getRoutes().subscribe({
      next: (lignes) => this.lignes.set(lignes),
      error: (err) => console.error('Impossible de charger les lignes', err),
    });
  }

  // Les horaires se mettent à jour toutes les 30 s, seulement quand la page est visible
  ionViewWillEnter(): void {
    this.charger();
    this.minuteur = setInterval(() => this.charger(), 30_000);
  }

  ionViewWillLeave(): void {
    clearInterval(this.minuteur);
  }

  private charger(): void {
    this.mtag.getHoraires(this.code()).subscribe({
      next: (horaires) => {
        this.horaires.set(horaires);
        this.erreur.set('');
        this.chargement.set(false);
      },
      error: () => {
        this.horaires.set([]);
        this.erreur.set('Impossible de charger les horaires.');
        this.chargement.set(false);
      },
    });
  }

  /** L'API sépare les variantes d'un même parcours : on les réunit par ligne et destination */
  private regrouper(horaires: Passages[], lignes: Ligne[]) {
    const maintenant = Date.now();
    const groupes = new Map<string, { ligneId: string; destination: string; departs: { heure: number; tempsReel: boolean }[] }>();

    for (const { pattern, times } of horaires) {
      const ligneId = pattern.id.split(':').slice(0, 2).join(':'); // "SEM:A:1:97..." -> "SEM:A"
      const destination = pattern.lastStopName || pattern.desc;
      const cle = `${ligneId} ${destination}`;
      const groupe = groupes.get(cle) ?? { ligneId, destination, departs: [] };
      for (const t of times) {
        const heure = (t.serviceDay + t.realtimeDeparture) * 1000; // en millisecondes
        if (heure > maintenant - 30_000) groupe.departs.push({ heure, tempsReel: t.realtime });
      }
      groupes.set(cle, groupe);
    }

    return [...groupes]
      .filter(([, g]) => g.departs.length)
      .map(([cle, g]) => {
        const ligne = lignes.find((l) => l.id === g.ligneId);
        return {
          cle,
          nom: ligne?.shortName ?? g.ligneId.split(':')[1],
          couleur: ligne?.color,
          texte: ligne?.textColor,
          destination: g.destination,
          passages: g.departs
            .sort((a, b) => a.heure - b.heure)
            .slice(0, 3)
            .map((d) => ({ texte: this.formater(d.heure, maintenant), tempsReel: d.tempsReel })),
        };
      })
      .sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { numeric: true }));
  }

  private formater(heure: number, maintenant: number): string {
    const minutes = Math.floor((heure - maintenant) / 60_000);
    if (minutes < 1) return 'Proche';
    return minutes < 60 ? `${minutes} min` : formatDate(heure, 'HH:mm', 'en');
  }
}
