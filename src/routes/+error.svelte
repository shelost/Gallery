<script>
  import { page } from "$app/state";

  const notFound = $derived(page.status === 404);
  const path = $derived(page.url.pathname);

  function goBack() {
    if (history.length > 1) history.back();
    else location.href = "/";
  }
</script>

<svelte:head>
  <title>{notFound ? "Page not found" : "Error"} | Heewon</title>
</svelte:head>

<section class="wall" aria-labelledby="error-title">
  <!-- The empty frame: a pale patch and a nail where a piece used to hang. -->
  <div class="frame" aria-hidden="true">
    <span class="nail"></span>
    <span class="patch">{page.status}</span>
  </div>

  <div class="placard">
    <h1 id="error-title">
      {notFound ? "Nothing hangs here" : "Something went wrong"}
    </h1>
    <p class="status">Error {page.status}</p>

    {#if notFound}
      <p class="body">
        There’s no page at <code>{path}</code>. It may have moved, or the link
        may have a typo.
      </p>
    {:else}
      <p class="body">
        {page.error?.message || "This page couldn’t load."} Try again in a moment.
      </p>
    {/if}

    <div class="actions">
      <a class="primary" href="/">Go to the gallery</a>
      <button type="button" class="secondary" onclick={goBack}>Go back</button>
    </div>
  </div>
</section>

<style lang="scss">
  /* Contrast on #ffffff (WCAG 2.2):
     ink   #0e0a33 → 18.6:1   (headings, body)
     muted #55536b →  7.4:1   (status line, code)
     rule  #8d8ca0 →  3.4:1   (frame edge, non-text ≥ 3:1)
     white on #030025 button → 20.4:1 */
  $ink: #0e0a33;
  $muted: #55536b;
  $rule: #8d8ca0;
  $patch: #f1f1f5;
  $dark: #030025;

  .wall {
    min-height: 100vh;
    min-height: 100dvh;
    box-sizing: border-box;
    padding: clamp(32px, 8vw, 96px) clamp(20px, 6vw, 80px);
    display: grid;
    grid-template-columns: minmax(180px, 320px) minmax(0, 380px);
    gap: clamp(32px, 7vw, 96px);
    align-items: end;
    justify-content: center;
    background: #fff;
  }

  /* ---------- the empty frame ---------- */
  .frame {
    position: relative;
    aspect-ratio: 4 / 5;
    border: 1px solid $rule;
    background: $patch;
    display: grid;
    place-items: center;
    box-shadow: inset 0 0 0 10px #fff, inset 0 0 0 11px rgba($rule, 0.45);
  }

  .nail {
    position: absolute;
    top: -34px;
    left: 50%;
    width: 7px;
    height: 7px;
    margin-left: -3.5px;
    border-radius: 50%;
    background: $ink;

    /* the wire the piece hung from */
    &::before,
    &::after {
      content: "";
      position: absolute;
      top: 3px;
      width: 52px;
      height: 1px;
      background: $rule;
      transform-origin: 0 0;
    }
    &::before {
      left: 3px;
      transform: rotate(33deg);
    }
    &::after {
      left: 3px;
      transform: rotate(147deg);
    }
  }

  .patch {
    font-family: var(--font-headers);
    font-weight: 200;
    font-size: clamp(64px, 12vw, 128px);
    letter-spacing: -0.04em;
    line-height: 1;
    color: $ink;
    opacity: 0.14; /* decorative; the status is also stated in the placard */
    user-select: none;
  }

  /* ---------- the wall label ---------- */
  .placard {
    padding-bottom: 8px;
    max-width: 380px;
  }

  .placard h1 {
    font-family: var(--font-headers);
    font-size: clamp(28px, 3.4vw, 40px);
    font-weight: 400;
    line-height: 1.12;
    letter-spacing: -0.02em;
    text-align: left;
    color: $ink;
    margin: 0;
  }

  .placard .status {
    margin: 10px 0 0;
    font-size: 15px;
    font-weight: 400;
    font-style: italic;
    color: $muted;
  }

  .placard .body {
    margin: 20px 0 0;
    font-size: 17px;
    font-weight: 400;
    line-height: 1.55;
    color: $ink;
  }

  code {
    font-family: inherit;
    font-size: inherit;
    color: $muted;
    overflow-wrap: anywhere;
    background: $patch;
    padding: 1px 5px;
    border-radius: 3px;
  }

  .actions {
    margin-top: 28px;
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .actions .primary,
  .actions .secondary {
    font-family: var(--font-body);
    font-size: 15px;
    font-weight: 500;
    line-height: 1;
    box-sizing: border-box;
    height: 44px;
    margin: 0;
    padding: 0 18px;
    box-shadow: none;
    display: inline-flex;
    align-items: center;
    border-radius: 999px;
    cursor: pointer;
    text-decoration: none;
    transition:
      background-color 0.15s ease,
      color 0.15s ease;
  }

  .actions .primary {
    background: $dark;
    color: #fff;
    border: 1px solid $dark;

    &:hover {
      background: #1d1a4a;
      text-decoration: none;
    }
  }

  .actions .secondary {
    background: #fff;
    color: $ink;
    border: 1px solid $rule;

    &:hover {
      background: $patch;
    }
  }

  .actions .primary:focus-visible,
  .actions .secondary:focus-visible {
    outline: 2px solid $dark;
    outline-offset: 3px;
  }

  @media (max-width: 640px) {
    .wall {
      grid-template-columns: minmax(0, 260px);
      align-items: start;
      align-content: center;
      gap: 40px;
    }
    .frame {
      width: 62%;
      justify-self: start;
      margin-top: 34px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .actions .primary,
    .actions .secondary {
      transition: none;
    }
  }
</style>
