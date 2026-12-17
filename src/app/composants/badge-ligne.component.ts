import { Component, input } from '@angular/core';

/** La pastille colorée d'une ligne (A, C1, 20...) */
@Component({
  selector: 'app-badge-ligne',
  template: '{{ nom() }}',
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 38px;
      height: 38px;
      padding: 0 8px;
      border-radius: 19px;
      box-sizing: border-box;
      font-weight: 700;
      font-style: italic;
    }
  `,
  host: {
    '[style.background]': "'#' + (couleur() || '666666')",
    '[style.color]': "'#' + (texte() || 'FFFFFF')",
  },
})
export class BadgeLigneComponent {
  readonly nom = input<string>();
  readonly couleur = input<string>();
  readonly texte = input<string>();
}
