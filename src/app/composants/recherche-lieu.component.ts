import { Component, inject, input, linkedSignal, model, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IonIcon, IonInput, IonItem, IonLabel, IonList } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { bus, location } from 'ionicons/icons';
import { Subject, catchError, debounceTime, of, switchMap } from 'rxjs';

import type { Lieu } from '../services/mtag';
import { Mtag } from '../services/mtag';

/** Un champ de recherche qui propose des arrêts et des lieux pendant la saisie */
@Component({
  selector: 'app-recherche-lieu',
  templateUrl: 'recherche-lieu.component.html',
  imports: [IonIcon, IonInput, IonItem, IonLabel, IonList],
})
export class RechercheLieuComponent {
  private mtag = inject(Mtag);
  private saisie = new Subject<string>();

  readonly label = input.required<string>();
  readonly types = input('clusters,lieux,rues');
  readonly lieu = model<Lieu | null>(null);

  // Suit le lieu choisi (utile quand on inverse départ et arrivée), mais reste modifiable
  readonly texte = linkedSignal(() => this.lieu()?.nom ?? '');
  readonly suggestions = signal<Lieu[]>([]);

  constructor() {
    addIcons({ bus, location });

    this.saisie
      .pipe(
        debounceTime(300), // attend une pause dans la frappe
        // switchMap abandonne la recherche précédente si une nouvelle arrive
        switchMap((texte) =>
          texte.length < 2
            ? of([])
            : this.mtag.chercherLieux(texte, this.types()).pipe(
                catchError((err) => {
                  console.error('Recherche impossible', err);
                  return of([]);
                }),
              ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((lieux) => this.suggestions.set(lieux));
  }

  taper(valeur: unknown): void {
    const texte = String(valeur ?? '');
    this.lieu.set(null);
    this.texte.set(texte);
    this.saisie.next(texte.trim());
  }

  choisir(lieu: Lieu): void {
    this.lieu.set(lieu);
    this.suggestions.set([]);
    this.saisie.next(''); // annule une recherche encore en cours
  }
}
