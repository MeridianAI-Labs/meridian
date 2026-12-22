// A página atrás do cubo de About. Fora do menu, da busca e do sitemap.
export const contact = 'contact@meridianpapers.com';
export const curiosityBody = `<main id="content" class="curiosity">
    <div class="curiosity-text">
      <h1>It all starts with a curiosity.</h1>
      <p>You clicked a black cube three times just to see what would happen. Our studies begin in much the same way.</p>
      <p>If there’s a question about AI you keep coming back to, we’d like to hear it. Tell us what you want to find out, what you have tried so far, and how you’d like to work with us. It doesn’t have to be a finished idea.</p>
      <p class="curiosity-mail"><a href="mailto:${contact}?subject=A%20curiosity">${contact}</a></p>
    </div>
    <button type="button" class="cube" data-cube="open" aria-label="Turn the cube" hidden><canvas></canvas></button>
  </main>`;
