# Automated tests (Playwright)

Run from the project root:

```powershell
npm run test:e2e
```

The first run needs the browsers: `npx playwright install chromium firefox webkit`. Chrome and Edge must be installed for those two projects.

`server.mjs` copies `prisma/dev.db` to `prisma/qa.db`, creates temporary admins with a random password (kept in the git-ignored `.auth/` folder), builds the site and serves it on port 3100. The real database is never written to and no e-mail is sent. Nothing may already be listening on port 3100, otherwise that server is reused.

Video is recorded for every test. To collect and join the videos of the last run (needs FFmpeg):

```powershell
node QA_Test_Results/Automated_Tests/collect-videos.mjs my_run
```

Set `$env:QA_VIDEO="off"` to skip video, or `$env:QA_SLOWMO="100"` to slow actions for watching.

Expected failures until the open items in `../Bug_Report.md` are addressed: the `Content-Security-Policy` header check and the light-theme contrast scan.
