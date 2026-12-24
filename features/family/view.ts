import { type Html, html } from '../../shared/html.ts';

export const family: Html = html`<section class="family" id="family" aria-labelledby="family-title">
  <div class="family-opening">
    <h2 id="family-title">Every website I've built is for someone I know</h2>
  </div>

  <article class="family-kat">
    <img class="family-portrait" src="/images/kat-laughing.webp" width="960" height="640" loading="lazy" alt="Kat in an apron, laughing at a carrot with a face carved into it">
    <div class="family-words">
      <h3>Kat cooks in Paris</h3>
      <p class="family-note">My sister Kat is a Michelin-trained chef who has been in Paris for 10 years. Food is very important to my family and to me.</p>
      <p>Kat was working in food television in New York, applied to Le Cordon Bleu, and moved to Paris three months later without a word of French. Now it's private dinners, events and classes, and NOKA, little energy bites rolled by hand.</p>
      <p class="family-links"><a href="https://katsavoia.com">katsavoia.com</a> <a href="https://noka-energie.com">noka-energie.com</a></p>
    </div>
    <img class="family-pasta" src="/images/kat-pasta.webp" width="1600" height="1200" loading="lazy" alt="Fresh filled pasta on a floured slate board">
    <img class="family-noka" src="/images/kat-noka.webp" width="1350" height="1800" loading="lazy" alt="Three NOKA energy bites stacked on top of each other">
  </article>

  <article class="family-lauren night">
    <img class="family-bronze" src="/images/lauren-expressions.webp" width="1919" height="601" loading="lazy" alt="Row of five bronze faces, from calm to shouting, with the middle one hidden behind two hands">
    <p class="caption">Expressions, bronze, 2004, by Lauren Savoia</p>
    <div class="family-words">
      <h3>Lauren casts faces in bronze</h3>
      <p class="family-note">My sister Lauren is an artist, so she would want a great sense of design and a website that's really impressive to look at.</p>
      <p>Lauren also paints, plans weddings and fundraisers, and teaches art to kids, adults and people living with Alzheimer's. At the Boys &amp; Girls Club in New Bedford, Lauren built an art program from nothing that took first place in the national show three times.</p>
      <p class="family-links"><a href="https://laurensavoia.com">laurensavoia.com</a></p>
    </div>
    <img class="family-portrait" src="/images/lauren-savoia.webp" width="1200" height="1177" loading="lazy" alt="Lauren smiling beside a vineyard with a pink flower tucked behind one ear">
  </article>

  <article class="family-stephan night">
    <figure>
      <img src="/images/stephan-at-sea-2400.webp" srcset="/images/stephan-at-sea-1200.webp 1200w, /images/stephan-at-sea-2400.webp 2400w" sizes="100vw" width="2400" height="1598" loading="lazy" alt="Stephan at sea at dusk, cameras over both shoulders">
      <figcaption class="caption">Photo by Gretchen Ertl</figcaption>
    </figure>
    <div class="family-words">
      <h3>Stephan spent 42 years behind a camera</h3>
      <p class="family-note">f4 &amp; See It is more than a website. It's the foundation my dad and I made to preserve his work as a two-time Pulitzer-winning photojournalist, and I've spent the last years building the platform around it. He spent so much of my life traveling, and my desire to travel comes from him.</p>
      <p>Most of those 42 years were at the Associated Press: presidential campaigns, the Barcelona Olympics, ground zero, and two Pulitzer Prizes shared with the AP's teams. The foundation's first exhibition, A Lifetime of Photojournalism, opened at SUNY Potsdam in 2026.</p>
      <p class="family-links"><a href="https://stephansavoia.org">stephansavoia.org</a> <a href="https://f4andseeit.org">f4andseeit.org</a></p>
    </div>
  </article>

  <article class="family-durrt">
    <img class="family-portrait" src="/images/durrt-rigs-camper.webp" width="1200" height="1200" loading="lazy" alt="Tan army truck turned camper, parked under trees with its door open and an awning out">
    <div class="family-words">
      <h3>Durrt Rigs gives old trucks another life</h3>
      <p class="family-note">Durrt Rigs is my passion project with my father-in-law, Jerry Durr. He brings his sense of design to it, and I bring my technical side.</p>
      <p>Flat-fender Willys Jeeps, surplus Humvees and army trucks become 4x4s and campers, built one at a time on Cape Cod. Jerry also runs JWD Architectural Design &amp; Production, and designs custom homes there.</p>
      <p class="family-links"><a href="https://durrtrigs.com">durrtrigs.com</a> <a href="https://jwdadp.com">jwdadp.com</a></p>
    </div>
    <img class="family-jeep" src="/images/durrt-rigs-jeep.webp" width="1200" height="800" loading="lazy" alt="Green 1979 Jeep CJ-7 on big tires with a winch and a roll cage">
  </article>
</section>`;
