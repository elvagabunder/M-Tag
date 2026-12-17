import type { ElementRef} from '@angular/core';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton,
  IonSegment, IonSegmentButton, IonLabel, IonSelect, IonSelectOption,
} from '@ionic/angular';
import type { Feature } from 'geojson';
import * as L from 'leaflet';
import { forkJoin } from 'rxjs';

import type { Arret, Ligne } from '../services/mtag';
import { CATEGORIES, Mtag } from '../services/mtag';

const TOUTES = { nom: 'Toutes', types: CATEGORIES.flatMap((c) => c.types) };

@Component({
  selector: 'app-carte',
  templateUrl: 'carte.page.html',
  styleUrls: ['carte.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonMenuButton,
    IonSegment, IonSegmentButton, IonLabel, IonSelect, IonSelectOption,
  ],
})
export class CartePage {
  private mtag = inject(Mtag);
  private router = inject(Router);
  private mapEl = viewChild.required<ElementRef<HTMLElement>>('map');
  private map?: L.Map;
  private calque = L.layerGroup(); // contient les lignes et les arrêts affichés
  private traces = new Map<string, Feature>(); // id de ligne -> tracé

  readonly categories = [TOUTES, ...CATEGORIES];
  readonly categorie = signal('Toutes');
  readonly ligneId = signal(''); // '' = toutes les lignes de la catégorie
  private lignes = signal<Ligne[]>([]);

  readonly lignesFiltrees = computed(() => {
    const types = this.categories.find((c) => c.nom === this.categorie())?.types ?? [];
    return this.lignes().filter((l) => types.includes(l.type));
  });

  // Leaflet mesure la div à la création : il faut attendre que la page soit affichée
  ionViewDidEnter(): void {
    if (this.map) {
      this.map.invalidateSize();
      return;
    }

    this.map = L.map(this.mapEl().nativeElement).setView([45.1885, 5.7245], 13);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(this.map);
    this.calque.addTo(this.map);

    this.chargerLignes();
  }

  choisirCategorie(nom: unknown): void {
    this.categorie.set(String(nom));
    this.ligneId.set('');
    this.dessiner();
  }

  choisirLigne(id: string): void {
    this.ligneId.set(id);
    this.dessiner();
  }

  private chargerLignes() {
    this.mtag.getRoutes().subscribe({
      next: (toutes) => {
        const lignes = toutes.filter((l) => TOUTES.types.includes(l.type));

        // L'API refuse une liste de lignes trop longue : on fait une requête par type
        const requetes = TOUTES.types.map((type) =>
          this.mtag.getTraces(lignes.filter((l) => l.type === type).map((l) => l.id)),
        );

        forkJoin(requetes).subscribe({
          next: (reponses) => {
            for (const trace of reponses.flatMap((r) => r.features)) {
              const id = String(trace.properties?.['id']).replace('_', ':');
              this.traces.set(id, trace);
            }
            // On ne propose que les lignes qu'on sait dessiner
            this.lignes.set(lignes.filter((l) => this.traces.has(l.id)));
            this.dessiner();
          },
          error: (err) => console.error('Impossible de charger les tracés', err),
        });
      },
      error: (err) => console.error('Impossible de charger les lignes', err),
    });
  }

  private dessiner() {
    this.calque.clearLayers();

    const choisie = this.lignesFiltrees().find((l) => l.id === this.ligneId());
    if (choisie) {
      const trace = this.dessinerTrace(choisie, 5);
      this.map?.fitBounds(trace.getBounds(), { padding: [20, 20] });
      this.dessinerArrets(choisie);
      return;
    }

    // Les trams sont en premier dans la liste : on les dessine en dernier, donc au-dessus
    for (const ligne of [...this.lignesFiltrees()].reverse()) {
      this.dessinerTrace(ligne, ligne.type === 'TRAM' ? 5 : 3);
    }
  }

  private dessinerTrace(ligne: Ligne, weight: number) {
    return L.geoJSON(this.traces.get(ligne.id), {
      style: { color: '#' + ligne.color, weight },
    })
      .on('click', () => this.choisirLigne(ligne.id))
      .addTo(this.calque);
  }

  private dessinerArrets(ligne: Ligne) {
    this.mtag.getArrets(ligne.id).subscribe({
      next: (arrets) => {
        // L'utilisateur a pu changer de ligne pendant le chargement
        if (this.ligneId() !== ligne.id) return;

        for (const arret of arrets) {
          L.circleMarker([arret.lat, arret.lon], {
            radius: 7,
            color: '#' + ligne.color,
            fillColor: 'white',
            fillOpacity: 1,
          })
            .bindPopup(() => this.creerBulle(arret))
            .addTo(this.calque);
        }
      },
      error: (err) => console.error('Impossible de charger les arrêts', err),
    });
  }

  private creerBulle(arret: Arret): HTMLElement {
    const bulle = document.createElement('div');
    const nom = document.createElement('strong');
    nom.textContent = `${arret.name} (${arret.city})`;
    const bouton = document.createElement('button');
    bouton.className = 'bouton-horaires';
    bouton.textContent = 'Voir les horaires';
    bouton.addEventListener('click', () =>
      this.router.navigate(['/tabs/horaires/arret', arret.code], { queryParams: { nom: arret.name } }),
    );
    bulle.append(nom, bouton);
    return bulle;
  }
}
