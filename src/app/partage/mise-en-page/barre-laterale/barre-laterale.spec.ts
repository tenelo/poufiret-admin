import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { ENTREES_ADMIN } from '../../../noyau/permissions/entrees-admin';
import { BarreLaterale } from './barre-laterale';

describe('BarreLaterale', () => {
  let component: BarreLaterale;
  let fixture: ComponentFixture<BarreLaterale>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarreLaterale],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    })
    .compileComponents();

    fixture = TestBed.createComponent(BarreLaterale);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('donne une icône différente à chaque entrée du menu admin', () => {
    const icones = ENTREES_ADMIN.flatMap((e) => [e, ...(e.sousEntrees ?? [])]).map((e) => e.icone);
    expect(new Set(icones).size).toBe(icones.length);
  });
});
