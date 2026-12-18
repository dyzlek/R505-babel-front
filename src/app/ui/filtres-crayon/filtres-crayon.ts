import { Component } from '@angular/core';

// Les filtres SVG du « trait qui bouillonne » (line boiling), posés une fois dans la coquille.
// Chaque filtre déforme le dessin avec un bruit différent (seed). L'animation CSS « bouillon »
// (styles.css) passe d'un filtre à l'autre sans transition, environ 8 fois par seconde :
// le trait tremble comme dans un dessin animé fait image par image.
// crayon-* pour les dessins (déformation 3 px), plume-* pour les titres (2 px, reste lisible).
@Component({
  selector: 'app-filtres-crayon',
  host: { class: 'absolute size-0 overflow-hidden', 'aria-hidden': 'true' },
  template: `
    <svg width="0" height="0" focusable="false">
      <defs>
        <filter id="crayon-1">
          <feTurbulence type="turbulence" baseFrequency="0.03" numOctaves="2" seed="1" />
          <feDisplacementMap
            in="SourceGraphic"
            scale="3"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="crayon-2">
          <feTurbulence type="turbulence" baseFrequency="0.03" numOctaves="2" seed="7" />
          <feDisplacementMap
            in="SourceGraphic"
            scale="3"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="crayon-3">
          <feTurbulence type="turbulence" baseFrequency="0.03" numOctaves="2" seed="13" />
          <feDisplacementMap
            in="SourceGraphic"
            scale="3"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="plume-1">
          <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves="2" seed="2" />
          <feDisplacementMap
            in="SourceGraphic"
            scale="2"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="plume-2">
          <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves="2" seed="8" />
          <feDisplacementMap
            in="SourceGraphic"
            scale="2"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="plume-3">
          <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves="2" seed="14" />
          <feDisplacementMap
            in="SourceGraphic"
            scale="2"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  `,
})
export class FiltresCrayon {}
