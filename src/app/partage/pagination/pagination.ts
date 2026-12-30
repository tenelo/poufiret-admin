import { Component, Signal, WritableSignal, computed, input, linkedSignal, signal } from '@angular/core';

/** Nombre de lignes par page, commun à toutes les listes de l'admin. */
export const TAILLE_PAGE_LISTE = 10;
export const TAILLES_PAGE_LISTE = [10, 25, 50] as const;

/** État de pagination d'une liste déjà chargée en mémoire (voir creerPagination). */
export interface Pagination<T> {
  /** Lignes de la page affichée. */
  readonly elements: Signal<readonly T[]>;
  readonly total: Signal<number>;
  readonly page: Signal<number>;
  readonly nombrePages: Signal<number>;
  readonly taille: WritableSignal<number>;
  allerA(page: number): void;
  /** Affiche la page contenant l'élément recherché (sans effet s'il est absent). */
  montrer(critere: (element: T) => boolean): void;
}

/**
 * Découpe en pages une liste déjà chargée. Retour à la page 1 quand la liste change nettement
 * (recherche, filtre) ; un rafraîchissement, un ajout ou une suppression garde la page courante.
 */
export function creerPagination<T>(source: Signal<readonly T[]>): Pagination<T> {
  const taille = signal<number>(TAILLE_PAGE_LISTE);
  const total = computed(() => source().length);
  const nombrePages = computed(() => Math.max(1, Math.ceil(total() / taille())));
  const demandee = linkedSignal<{ total: number; taille: number }, number>({
    source: () => ({ total: total(), taille: taille() }),
    computation: (etat, avant) =>
      avant && avant.source.taille === etat.taille && Math.abs(avant.source.total - etat.total) <= 1
        ? avant.value
        : 1,
  });
  const page = computed(() => Math.min(demandee(), nombrePages()));
  const allerA = (numero: number) => demandee.set(Math.min(Math.max(1, numero), nombrePages()));
  return {
    elements: computed(() => source().slice((page() - 1) * taille(), page() * taille())),
    total,
    page,
    nombrePages,
    taille,
    allerA,
    montrer: (critere) => {
      const position = source().findIndex(critere);
      if (position >= 0) allerA(Math.floor(position / taille()) + 1);
    },
  };
}

/** Barre « Précédent / Suivant » d'une liste paginée ; masquée si tout tient sur une page. */
@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.html',
  styleUrl: './pagination.scss',
})
export class PaginationListe {
  readonly pages = input.required<Pagination<unknown>>();

  readonly tailles = TAILLES_PAGE_LISTE;
  readonly visible = computed(() => this.pages().total() > TAILLE_PAGE_LISTE);
  readonly debut = computed(() => (this.pages().page() - 1) * this.pages().taille() + 1);
  readonly fin = computed(() => Math.min(this.pages().page() * this.pages().taille(), this.pages().total()));

  choisirTaille(valeur: string): void {
    this.pages().taille.set(Number(valeur));
  }
}
