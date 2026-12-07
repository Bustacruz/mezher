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

- Keep new focus minigame rules in `src/lib/focus-mini-rules.ts` and UI in `src/components/focus-mini-games.tsx` so round generation and input validation remain independently testable.
- Start minigame timers only after explicit play actions and clean up timers and audio on exit so touch play, reduced-motion users and navigation remain safe.
