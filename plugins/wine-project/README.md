# Wine Project for Claude

Connect Claude to your personal [Wine Project](https://wineproject.ai) cellar.
Ask which wines you rated four stars or higher, add bottles to your shelf,
or save a tasting note after opening the last bottle.

Install from Claude Code with the following command.

```text
/plugin install wine-project --marketplace turnnoblindeye/wine-project-mcp
```

Check [connection availability](https://github.com/turnnoblindeye/wine-project-mcp#readme)
first. When account connections are enabled, open `/mcp`, select
**wine-project**, and sign in through Wine Project. Run `/wine-project:setup`
for help. The browser demo keeps a separate collection on your device.

The single [manage_wines tool](https://github.com/turnnoblindeye/wine-project-mcp/blob/main/TOOLS.md)
can read all your records and make permanent changes. Review proposed edits
before approving them. To keep your notes after you finish a wine, set its
bottle count to zero. Deleting the entry also deletes the notes and rating.

[Report an issue](https://github.com/turnnoblindeye/wine-project-mcp/issues)
without including personal cellar data, screenshots of your account or sign-in details.
