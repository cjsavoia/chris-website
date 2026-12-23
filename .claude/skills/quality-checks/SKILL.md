---

name: quality-checks
description: Sets up or extends a website's linting, browser tests, GitHub check and protection of main. Use to add these to a site, when an agent repeats a mistake that a rule could catch, or when checks are slow or miss bugs.
---

# Quality checks

A written instruction gets missed, and a failing check doesn't. Put each check at the first level that can
catch the mistake: a type, then a lint rule, then a browser test.

## Turn a mistake into a rule

This is the most common reason to be here.

1. Look for a rule that already exists in Biome, then in oxlint.
2. If there is none, write one beside [no-comments.ts](../../../lint/no-comments.ts).
3. Make its message say how to fix the problem, and fix it automatically where that is safe.
4. Put the mistake back and watch the rule fail. Then remove it.

Turn a rule off only when it is wrong for the whole project. Do that in its settings file, never with a comment
in the code, and give the reason in the pull request.

## Linting

Copy these files, and the matching scripts in [package.json](../../../package.json):

| File                                              | What it catches                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [biome.json](../../../biome.json)                 | Formatting, common bugs, long files, reused names, lost errors, fixed waits in tests |
| [.oxlintrc.json](../../../.oxlintrc.json)         | Forgotten `await`, conditions that are always true or false, comments                |
| [no-comments.ts](../../../lint/no-comments.ts)    | Any comment without a link to the outside bug it works around                        |
| [.htmlvalidate.json](../../../.htmlvalidate.json) | Invalid HTML                                                                         |
| [tsconfig.json](../../../tsconfig.json)           | Type mistakes, on the strictest settings                                             |

knip needs no settings file. It finds unused files, exports and packages.

**An existing site with comments:** decide each one before you run `npm run fix`, which deletes them.

- It repeats the code: delete it.
- It explains a name or a value: rename it, or make it a type.
- It warns about a mistake: write the rule or test that catches it.
- It describes an outside bug: keep it, with the link.

Do this while no other pull request is open, because it touches most files.

## Browser tests

Copy [playwright.config.ts](../../../playwright.config.ts) and [site.spec.ts](../../../tests/site.spec.ts).
They run the real site in Chrome's and Safari's engines, and read the list of pages from the site itself.

- Test what a visitor would find broken, never today's colors, order or sizes.
- Load a page once and resize it, rather than once per size.
- Wait for a condition, never for a number of seconds.
- Keep the whole check under about two minutes. If it grows past that, make the same deliberate mistakes against
  a smaller set, and switch only if it catches as many.

**Prove the tests work.** Break the site once per kind of mistake and confirm that the right test fails: a wrong
link, something wider than a phone, faint text, a lost security header. When the site has real behavior to
protect, keep that list as a command that runs on a copy of the site.

## GitHub

Copy [check.yml](../../../.github/workflows/check.yml), [dependabot.yml](../../../.github/dependabot.yml) and
[pre-push](../../../.githooks/pre-push). Drafts run no tests, so open a draft, finish, run `npm run check`, and mark
it ready once. Keep the Playwright image in `check.yml` on the same version as `package.json`.

The owner changes the settings below, because agents usually can't. Give them the steps, then confirm with the
commands.

**Merging:** Settings → General → Pull Requests. Allow only squash merging, with the pull request's title and
description as the message, and delete branches automatically.

```sh
gh api repos/OWNER/REPO --jq '{allow_squash_merge, allow_merge_commit, allow_rebase_merge, delete_branch_on_merge}'
```

**Protecting `main`:** Settings → Rules → Rulesets → New ruleset → Import a ruleset, and pick
[protect-main.json](protect-main.json). Every change then needs a pull request that passes `check`. Nobody can
bypass it, admins included, because agents work with an admin's access.

Import it only once a job named `check` has run. Without one, no pull request can merge, including the one that would
add it.

```sh
gh api repos/OWNER/REPO/rules/branches/main --jq '.[].type'
```

A private repository on a free personal account can't have rulesets. Tell the owner that `main` is protected only by
agreement. Don't make it public to get them until you have checked its whole history for private files.

## Done when

- `npm run check` passes, and each new check has failed once on purpose
- Both commands above show the settings you asked for
