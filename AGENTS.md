<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Persist the homepage image in its own public-read, admin-write Cloud table and load it through a public server function; changes must reach all visitors, not only the admin browser.
- Handle the admin logo shortcut in the shared storefront header, deferring ordinary home navigation briefly so repeated clicks survive across pages; keep authentication guards unchanged.
- Identify product details with a validated /product?id= search value and a public server read, so shared links and all catalog entry points resolve the same selected product.
- Keep shared product normalization browser-safe and separate from client hooks, so server reads cannot import browser authentication code.
- Persist guest favorites through a shared external store, so cards, header counts, and the favorites page stay synchronized without accounts.
