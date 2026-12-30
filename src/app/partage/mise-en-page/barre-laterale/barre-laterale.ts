import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../../noyau/auth/auth.service';
import { PermissionsService } from '../../../noyau/permissions/permissions.service';
import { ENTREES_ADMIN, EntreeMenuAdmin, entreeAccessible } from '../../../noyau/permissions/entrees-admin';
import { ICONES_MENU, IconeMenu } from '../../../noyau/permissions/icones-menu';
import { ProfilPartenaireContexteService } from '../../../noyau/partenaire/profil-partenaire-contexte.service';
import { PermissionsAdmin } from '../../../modeles/permissions-admin.model';

interface EntreeMenuPartenaire {
  libelle: string;
  icone: IconeMenu;
  lien?: string;
}

// EntreeMenuAdmin et ENTREES_ADMIN vivent désormais dans noyau/permissions/entrees-admin.ts
// (partagé avec tableauDeBordAdminGuard) — plus de définition locale ici.
// Commun à tous les partenaires. Pour un restaurateur, "Ma carte"/"Mes menus" remplacent
// "Mes catégories"/"Mes produits" (voir ENTREES_PARTENAIRE_RESTAURATEUR) — même donnée, interface
// restaurant dédiée (espace restaurant, voir fonctionnalites/restaurants/).
const ENTREES_PARTENAIRE_STANDARD: EntreeMenuPartenaire[] = [
  { libelle: 'Tableau de bord', icone: 'tableau-de-bord', lien: '/tableau-de-bord' },
  { libelle: 'Mon profil', icone: 'mon-profil', lien: '/mon-profil' },
  { libelle: 'Mes catégories', icone: 'categories', lien: '/mes-categories' },
  { libelle: 'Mes produits', icone: 'produits', lien: '/mes-produits' },
  { libelle: 'Mes commandes', icone: 'commandes', lien: '/mes-commandes' },
  { libelle: 'Publicités', icone: 'publicites', lien: '/publicites' },
];

const ENTREES_PARTENAIRE_RESTAURATEUR: EntreeMenuPartenaire[] = [
  { libelle: 'Tableau de bord', icone: 'tableau-de-bord', lien: '/tableau-de-bord' },
  { libelle: 'Mon profil', icone: 'mon-profil', lien: '/mon-profil' },
  { libelle: 'Mon établissement', icone: 'etablissement', lien: '/mon-restaurant' },
  { libelle: 'Ma carte', icone: 'carte', lien: '/ma-carte' },
  { libelle: 'Mes menus', icone: 'menus', lien: '/mes-menus' },
  { libelle: 'Mes commandes', icone: 'commandes', lien: '/mes-commandes' },
  { libelle: 'Publicités', icone: 'publicites', lien: '/publicites' },
];

// Grilleur (gabarit grillades) et fast-food (gabarit fast_food) : même espace établissement que
// le restaurateur, carte (« Formats »/« Tailles »), mais sans "Mes menus" (menus_actifs: false).
const ENTREES_PARTENAIRE_SANS_MENUS: EntreeMenuPartenaire[] = [
  { libelle: 'Tableau de bord', icone: 'tableau-de-bord', lien: '/tableau-de-bord' },
  { libelle: 'Mon profil', icone: 'mon-profil', lien: '/mon-profil' },
  { libelle: 'Mon établissement', icone: 'etablissement', lien: '/mon-restaurant' },
  { libelle: 'Ma carte', icone: 'carte', lien: '/ma-carte' },
  { libelle: 'Mes commandes', icone: 'commandes', lien: '/mes-commandes' },
  { libelle: 'Publicités', icone: 'publicites', lien: '/publicites' },
];

// Boulangerie, pharmacie, mode, librairie : même espace établissement, sans menus (son onglet
// catalogue porte les libellés du gabarit) ; « Mes catégories » / « Mes produits » (catalogue
// général) restent dans le menu.
const ENTREES_PARTENAIRE_ETABLISSEMENT: EntreeMenuPartenaire[] = [
  { libelle: 'Tableau de bord', icone: 'tableau-de-bord', lien: '/tableau-de-bord' },
  { libelle: 'Mon profil', icone: 'mon-profil', lien: '/mon-profil' },
  { libelle: 'Mon établissement', icone: 'etablissement', lien: '/mon-restaurant' },
  { libelle: 'Mes catégories', icone: 'categories', lien: '/mes-categories' },
  { libelle: 'Mes produits', icone: 'produits', lien: '/mes-produits' },
  { libelle: 'Mes commandes', icone: 'commandes', lien: '/mes-commandes' },
  { libelle: 'Publicités', icone: 'publicites', lien: '/publicites' },
];

const ENTREES_PARTENAIRE_LOUEUR: EntreeMenuPartenaire[] = [
  { libelle: 'Tableau de bord', icone: 'tableau-de-bord', lien: '/tableau-de-bord' },
  { libelle: 'Mon profil', icone: 'mon-profil', lien: '/mon-profil' },
  { libelle: 'Mes logements', icone: 'logements', lien: '/mes-logements' },
  { libelle: 'Mes demandes', icone: 'demandes', lien: '/mes-demandes' },
  { libelle: 'Publicités', icone: 'publicites', lien: '/publicites' },
];

const ENTREES_PARTENAIRE_LOUEUR_VOITURE: EntreeMenuPartenaire[] = [
  { libelle: 'Tableau de bord', icone: 'tableau-de-bord', lien: '/tableau-de-bord' },
  { libelle: 'Mon profil', icone: 'mon-profil', lien: '/mon-profil' },
  { libelle: 'Mes véhicules', icone: 'vehicules', lien: '/mes-vehicules' },
  { libelle: 'Mes demandes', icone: 'demandes', lien: '/mes-demandes' },
  { libelle: 'Publicités', icone: 'publicites', lien: '/publicites' },
];

const ENTREES_PARTENAIRE_HOTELIER: EntreeMenuPartenaire[] = [
  { libelle: 'Tableau de bord', icone: 'tableau-de-bord', lien: '/tableau-de-bord' },
  { libelle: 'Mon profil', icone: 'mon-profil', lien: '/mon-profil' },
  { libelle: 'Mon établissement', icone: 'etablissement', lien: '/mon-etablissement' },
  { libelle: 'Mes hébergements', icone: 'hebergements', lien: '/mes-hebergements' },
  { libelle: 'Mes demandes', icone: 'demandes', lien: '/mes-demandes' },
  { libelle: 'Publicités', icone: 'publicites', lien: '/publicites' },
];

/**
 * Menu latéral de la coquille applicative. Les entrées affichées dépendent du
 * rôle de l'utilisateur connecté (admin vs partenaire) ; côté admin, chaque
 * entrée n'apparaît que si l'admin connecté a la capacité qu'elle requiert
 * (chargée par PermissionsService, mis en cache — voir CoquilleApplication
 * pour le déclenchement du chargement).
 */
@Component({
  selector: 'app-barre-laterale',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './barre-laterale.html',
  styleUrl: './barre-laterale.scss',
})
export class BarreLaterale {
  private readonly authService = inject(AuthService);
  private readonly permissionsService = inject(PermissionsService);
  private readonly profilPartenaireContexte = inject(ProfilPartenaireContexteService);
  private readonly router = inject(Router);

  /** Tracés SVG des icônes, par nom. */
  readonly traces = ICONES_MENU;

  readonly estAdmin = computed(() => this.authService.role() === 'admin');

  readonly entreesPartenaire = computed<EntreeMenuPartenaire[]>(() => {
    if (this.profilPartenaireContexte.estRestaurateur()) return ENTREES_PARTENAIRE_RESTAURATEUR;
    if (this.profilPartenaireContexte.estSansMenus()) return ENTREES_PARTENAIRE_SANS_MENUS;
    if (this.profilPartenaireContexte.estEtablissement()) return ENTREES_PARTENAIRE_ETABLISSEMENT;
    if (this.profilPartenaireContexte.estLoueur()) return ENTREES_PARTENAIRE_LOUEUR;
    if (this.profilPartenaireContexte.estLoueurVoiture()) return ENTREES_PARTENAIRE_LOUEUR_VOITURE;
    if (this.profilPartenaireContexte.estHotelier()) return ENTREES_PARTENAIRE_HOTELIER;
    return ENTREES_PARTENAIRE_STANDARD;
  });

  readonly entreesAdmin = computed<EntreeMenuAdmin[]>(() => {
    const permissions = this.permissionsService.permissionsActuelles();
    return permissions ? this.filtrerEntrees(ENTREES_ADMIN, permissions) : [];
  });

  // Groupes dépliants (ex. "Audit") explicitement dépliés par l'admin ; vide = tous repliés par défaut.
  private readonly groupesDeplies = signal<ReadonlySet<string>>(new Set());

  /** Vrai si une de ses sous-entrées correspond à l'URL courante (même règle que routerLinkActive). */
  estGroupeActif(groupe: EntreeMenuAdmin): boolean {
    return !!groupe.sousEntrees?.some((sousEntree) => !!sousEntree.lien && this.router.isActive(sousEntree.lien, false));
  }

  // Un groupe contenant l'entrée active reste déplié même sans action de l'admin (y compris en
  // arrivant directement sur son URL) ; les autres suivent uniquement `groupesDeplies`.
  estGroupeDeplie(groupe: EntreeMenuAdmin): boolean {
    return this.groupesDeplies().has(groupe.libelle) || this.estGroupeActif(groupe);
  }

  basculerGroupe(groupe: EntreeMenuAdmin): void {
    this.groupesDeplies.update((ensemble) => {
      const copie = new Set(ensemble);
      if (copie.has(groupe.libelle)) {
        copie.delete(groupe.libelle);
      } else {
        copie.add(groupe.libelle);
      }
      return copie;
    });
  }

  private filtrerEntrees(entrees: EntreeMenuAdmin[], permissions: PermissionsAdmin): EntreeMenuAdmin[] {
    const resultat: EntreeMenuAdmin[] = [];
    for (const entree of entrees) {
      if (entree.sousEntrees) {
        const sousEntrees = this.filtrerEntrees(entree.sousEntrees, permissions);
        if (sousEntrees.length > 0) {
          resultat.push({ ...entree, sousEntrees });
        }
        continue;
      }
      if (entreeAccessible(entree, permissions)) {
        resultat.push(entree);
      }
    }
    return resultat;
  }
}
