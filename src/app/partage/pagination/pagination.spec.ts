import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { PaginationListe, creerPagination } from './pagination';

const liste = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe('creerPagination', () => {
  it('découpe la liste sans perdre de ligne', () => {
    const pages = creerPagination(signal(liste(23)));
    const vues: number[] = [];
    for (let p = 1; p <= pages.nombrePages(); p++) {
      pages.allerA(p);
      vues.push(...pages.elements());
    }
    expect(pages.nombrePages()).toBe(3);
    expect(vues).toEqual(liste(23));
  });

  it('revient en page 1 après un filtre, garde la page après une suppression', () => {
    const source = signal(liste(45));
    const pages = creerPagination(source);
    pages.allerA(3);
    source.set(liste(44));
    expect(pages.page()).toBe(3);
    source.set(liste(30));
    expect(pages.page()).toBe(1);
  });

  it('affiche la page qui contient un élément', () => {
    const pages = creerPagination(signal(liste(30)));
    pages.montrer((n) => n === 25);
    expect(pages.page()).toBe(3);
  });

  it('recule si la dernière page disparaît', () => {
    const source = signal(liste(21));
    const pages = creerPagination(source);
    pages.allerA(3);
    source.set(liste(20));
    expect(pages.page()).toBe(2);
    expect(pages.elements().length).toBe(10);
  });
});

describe('PaginationListe', () => {
  function creer(n: number) {
    const fixture = TestBed.createComponent(PaginationListe);
    fixture.componentRef.setInput('pages', creerPagination(signal(liste(n))));
    fixture.detectChanges();
    return fixture;
  }

  it('est masquée quand tout tient sur une page', () => {
    expect(creer(10).nativeElement.querySelector('nav')).toBeNull();
  });

  it('passe à la page suivante', () => {
    const fixture = creer(17);
    const boutons = fixture.nativeElement.querySelectorAll('button');
    boutons[1].click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('11–17 sur 17');
    expect(boutons[1].disabled).toBeTrue();
  });
});
