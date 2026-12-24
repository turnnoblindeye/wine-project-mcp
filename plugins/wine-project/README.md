# Wine Project for Claude

Connect Claude to your personal [Wine Project](https://wineproject.ai) cellar.
Ask which wines you rated four stars or higher, add bottles to your shelf,
or save a tasting note after opening the last bottle.

Install from Claude Code with the following command.

```text
/plugin install wine-project --marketplace turnnoblindeye/wine-project-mcp
```

Open `/mcp`, select **wine-project**, and sign in through Wine Project with
Apple or Google. Choose **Can view and change my cellar** to let Claude save
changes. Run `/wine-project:setup` for help. The browser demo keeps a separate collection on your device.

The single [manage_wines tool](https://github.com/turnnoblindeye/wine-project-mcp/blob/main/TOOLS.md)
can read all your records and make permanent changes. Review proposed edits
before approving them. Finished wines keep their notes at a
bottle count of zero. Deleting one also deletes its journal and rating.

[Report an issue](https://github.com/turnnoblindeye/wine-project-mcp/issues)
without including personal cellar data, screenshots of your account or sign-in details.
