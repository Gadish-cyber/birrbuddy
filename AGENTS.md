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

- Keep the screenshot-derived banking, savings, and report palettes in global semantic CSS tokens so references remain consistent across screens.
- Use the reusable SpendingChart component with Recharts for category reports so chart rendering stays separate from report filtering and export logic.
- Use the shared CategoryIcon component for category visuals so entry, activity, and reports keep the same icon mapping.
