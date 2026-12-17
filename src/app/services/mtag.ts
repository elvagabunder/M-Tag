import { HttpClient, HttpParams } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import type { FeatureCollection, Point } from 'geojson';
import type { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs';

export interface Ligne {
  id: string; // ex : "SEM:A"
  shortName: string;
  longName: string;
  color: string; // sans le #
  textColor: string; // sans le #
  type: string; // TRAM, CHRONO, PROXIMO, FLEXO...
}

export interface Arret {
  id: string;
  code: string; // à utiliser pour demander les horaires
  name: string;
  city: string;
  lat: number;
  lon: number;
}

/** Un arrêt, un lieu ou une rue trouvé par la recherche */
export interface Lieu {
  nom: string;
  ville: string;
  lat: number;
  lon: number;
  codeArret?: string; // seulement pour les arrêts
}

/** Les prochains passages d'une ligne dans une direction */
export interface Passages {
  pattern: { id: string; desc: string; lastStopName: string };
  times: {
    serviceDay: number; // début de la journée, en secondes
    realtimeDeparture: number; // secondes écoulées depuis serviceDay
    realtime: boolean;
  }[];
}

export interface Etape {
  mode: string; // WALK, TRAM, BUS...
  startTime: number;
  endTime: number;
  duration: number; // en secondes
  distance: number; // en mètres
  transitLeg: boolean;
  from: { name: string };
  to: { name: string };
  headsign?: string;
  routeShortName?: string;
  routeColor?: string;
  routeTextColor?: string;
}

export interface Trajet {
  duration: number; // en secondes
  startTime: number;
  endTime: number;
  transfers: number;
  legs: Etape[];
}

interface ReponseTrajets {
  plan?: { itineraries: Trajet[] };
  error?: { msg: string };
}

export const CATEGORIES = [
  { nom: 'Tram', types: ['TRAM'] },
  { nom: 'Chrono', types: ['CHRONO', 'CHRONO_PERI'] },
  { nom: 'Proximo', types: ['PROXIMO'] },
  { nom: 'Flexo', types: ['FLEXO'] },
];

@Service()
export class Mtag {
  private http = inject(HttpClient);
  private api = 'https://data.mobilites-m.fr/api';

  // shareReplay garde la réponse : la liste n'est téléchargée qu'une fois pour toutes les pages
  private lignes$ = this.http
    .get<Ligne[]>(`${this.api}/routers/default/index/routes`)
    .pipe(shareReplay(1));

  getRoutes(): Observable<Ligne[]> {
    return this.lignes$;
  }

  getArrets(ligneId: string): Observable<Arret[]> {
    return this.http.get<Arret[]>(`${this.api}/routers/default/index/routes/${ligneId}/clusters`);
  }

  getTraces(ligneIds: string[]): Observable<FeatureCollection> {
    // Cette route attend "SEM_A,SEM_B" et non "SEM:A,SEM:B"
    const codes = ligneIds.map((id) => id.replace(':', '_')).join(',');
    return this.http.get<FeatureCollection>(`${this.api}/lines/json?types=ligne&codes=${codes}`);
  }

  getHoraires(codeArret: string): Observable<Passages[]> {
    return this.http
      .get<Passages[] | null>(`${this.api}/routers/default/index/clusters/${codeArret}/stoptimes`)
      .pipe(map((passages) => passages ?? [])); // réponse vide s'il n'y a plus de passage
  }

  /** types : "clusters" (arrêts), "lieux" et "rues", séparés par des virgules */
  chercherLieux(texte: string, types: string): Observable<Lieu[]> {
    const params = new HttpParams({ fromObject: { types, query: texte } });
    return this.http
      .get<FeatureCollection<Point> | null>(`${this.api}/find/json`, { params })
      .pipe(
        map((reponse) =>
          (reponse?.features ?? []).slice(0, 8).map(({ properties: p, geometry }) => ({
            nom: p?.['name'] ?? p?.['LIBELLE'],
            ville: p?.['city'] ?? p?.['COMMUNE'],
            lon: geometry.coordinates[0],
            lat: geometry.coordinates[1],
            codeArret: p?.['type'] === 'clusters' ? p['code'] : undefined,
          })),
        ),
      );
  }

  chercherTrajets(
    depart: Lieu,
    arrivee: Lieu,
    date: string, // AAAA-MM-JJ
    heure: string, // HH:mm
    arriverAvant: boolean,
  ): Observable<Trajet[]> {
    const params = new HttpParams({
      fromObject: {
        fromPlace: `${depart.lat},${depart.lon}`,
        toPlace: `${arrivee.lat},${arrivee.lon}`,
        mode: 'WALK,TRANSIT',
        date,
        time: heure,
        arriveBy: arriverAvant,
        numItineraries: 4,
        locale: 'fr',
      },
    });
    return this.http.get<ReponseTrajets>(`${this.api}/routers/default/plan`, { params }).pipe(
      map((reponse) => {
        if (reponse.error) throw new Error(reponse.error.msg);
        return reponse.plan?.itineraries ?? [];
      }),
    );
  }
}
