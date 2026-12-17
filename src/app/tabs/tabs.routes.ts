import type { Routes } from '@angular/router';

import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'carte',
        loadComponent: () => import('../carte/carte.page').then((m) => m.CartePage),
      },
      {
        path: 'services',
        data: { titre: 'Services' },
        loadComponent: () => import('../a-venir/a-venir.page').then((m) => m.AVenirPage),
      },
      {
        path: 'itineraire',
        loadComponent: () => import('../itineraire/itineraire.page').then((m) => m.ItinerairePage),
      },
      {
        path: 'horaires',
        loadComponent: () => import('../horaires/horaires.page').then((m) => m.HorairesPage),
      },
      {
        path: 'horaires/ligne/:ligneId',
        loadComponent: () => import('../ligne/ligne.page').then((m) => m.LignePage),
      },
      {
        path: 'horaires/arret/:code',
        loadComponent: () => import('../arret/arret.page').then((m) => m.ArretPage),
      },
      {
        path: 'favoris',
        data: { titre: 'Favoris' },
        loadComponent: () => import('../a-venir/a-venir.page').then((m) => m.AVenirPage),
      },
      {
        path: '',
        redirectTo: '/tabs/carte',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/carte',
    pathMatch: 'full',
  },
];
