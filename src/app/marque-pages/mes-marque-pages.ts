import {
  Component,
  Injector,
  afterNextRender,
  type ElementRef,
  PendingTasks,
  computed,
  inject,
  input,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { FormField, FormRoot, form, maxLength } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { Infos } from '../bibliotheque/infos';
import { messagesErreur } from '../http/erreurs-api';
import { decouperAdresse } from '../lecture/adresse';
import { type MarquePage, MarquePagesApi, TAILLE_LOT } from './marque-pages-api';

// ?lot= arrive en chaîne (ou absent) : un nombre entier à partir de 1, sinon 1
function versLot(valeur: unknown): number {
  const lot = Math.trunc(numberAttribute(valeur, 1));

  return lot >= 1 ? lot : 1;
}

// /moi/marque-pages (M3) : la liste du membre, par lots de 20, du plus récent au plus ancien.
// Le numéro du lot est dans l'URL : Retour du navigateur, rechargement et partage le gardent.
@Component({
  imports: [RouterLink, FormRoot, FormField],
  selector: 'app-mes-marque-pages',
  templateUrl: './mes-marque-pages.html',
})
export class MesMarquePages {
  private readonly api = inject(MarquePagesApi);
  private readonly router = inject(Router);
  private readonly taches = inject(PendingTasks);
  private readonly infos = inject(Infos).infos;
  private readonly injecteur = inject(Injector);

  readonly lot = input(1, { transform: versLot });

  protected readonly liste = this.api.liste(this.lot);

  protected readonly nombreDeLots = computed(() =>
    this.liste.hasValue() ? Math.max(1, Math.ceil(this.liste.value().total / TAILLE_LOT)) : 1,
  );

  // Notre identifiant : une page gardée chez une autre bibliothèque (M13) ne s'ouvre pas encore
  // ici (la lecture chez un pair viendra avec le réseau), on l'affiche sans lien
  protected readonly ici = computed(() =>
    this.infos.hasValue() ? this.infos.value().identifiant : undefined,
  );

  protected readonly erreurAction = signal('');

  // --- Renommer : un seul marque-page en édition à la fois ---
  protected readonly enEdition = signal<string | null>(null);
  protected readonly modeleTitre = signal({ titre: '' });
  protected readonly formulaireTitre = form(
    this.modeleTitre,
    (champs) => {
      maxLength(champs.titre, 100, { message: 'Un titre fait 100 caractères au plus.' });
    },
    {
      submission: {
        action: async (champs) => {
          const id = this.enEdition();

          if (id === null) {
            return undefined;
          }

          await this.agir(async () => {
            await this.api.renommer(id, champs.titre().value());
            this.enEdition.set(null);
          });

          return undefined;
        },
      },
    },
  );

  protected renommer(marquePage: MarquePage) {
    this.erreurAction.set('');
    this.modeleTitre.set({ titre: marquePage.titre ?? '' });
    this.enEdition.set(marquePage.id);
    // Le champ n'existe qu'après le prochain affichage : on lui donne alors le focus, pour
    // taper tout de suite (au clavier comme à la souris)
    afterNextRender(() => document.getElementById(`titre-${marquePage.id}`)?.focus(), {
      injector: this.injecteur,
    });
  }

  // --- Retirer : confirmé dans une boîte de dialogue native ---
  private readonly dialogue = viewChild.required<ElementRef<HTMLDialogElement>>('confirmation');
  protected readonly aRetirer = signal<MarquePage | null>(null);

  protected demanderRetrait(marquePage: MarquePage) {
    this.erreurAction.set('');
    this.aRetirer.set(marquePage);
    // showModal : le reste de la page devient inerte, Échap ferme, le focus va dans la boîte
    this.dialogue().nativeElement.showModal();
  }

  protected async confirmerRetrait() {
    const marquePage = this.aRetirer();
    this.dialogue().nativeElement.close();

    if (!marquePage) {
      return;
    }

    const dernierDuLot = this.liste.hasValue() && this.liste.value().elements.length === 1;

    await this.agir(async () => {
      await this.api.retirer(marquePage.id);

      // Le lot devient vide : on recule d'un lot plutôt que d'afficher une page vide
      if (dernierDuLot && this.lot() > 1) {
        await this.router.navigate([], { queryParams: { lot: this.lot() - 1 } });
      }
    });
  }

  // Une écriture, puis la liste relue depuis le serveur : c'est lui qui fait foi
  private agir(travail: () => Promise<void>) {
    return this.taches.run(async () => {
      try {
        await travail();
        this.liste.reload();
      } catch (e) {
        this.erreurAction.set(messagesErreur(e)[0]);
      }
    });
  }

  // Ce qu'on montre d'une adresse : la page et un hexagone raccourci (il peut faire 3 004 caractères)
  protected resume(adresse: string): string {
    const e = decouperAdresse(adresse);

    if (!e) {
      return adresse;
    }

    const hexagone = e.hexagone.length > 12 ? `${e.hexagone.slice(0, 6)}…` : e.hexagone;

    return `Page ${e.page} · volume ${e.volume} · hexagone ${hexagone}`;
  }

  protected date(iso: string): string {
    return new Date(iso).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
}
