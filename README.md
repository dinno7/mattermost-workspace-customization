# Workspace Customizations

Workspace Customizations is a Mattermost plugin for adding workspace tools. Its **App Launchers** feature lets system admins add links to internal tools, dashboards, and other websites. Launchers can open inside Mattermost or in a browser tab.

- **Minimum Mattermost version** — 10.12.0
- **Server platforms** — Linux AMD64 and ARM64
- **Plugin ID** — `workspace-customizations`

## Install

1. Download `workspace-customizations-<version>.tar.gz` from [GitHub Releases](https://github.com/dinno7/mattermost-workspace-customization/releases) or build it locally with `make dist`.
2. As a system admin, open **System Console → Plugins → Plugin Management**. Enable plugins and allow uploads for custom plugin bundles. [Mattermost plugin installation guide](https://docs.mattermost.com/administration-guide/configure/manage-plugins#plugin-upload)
3. Upload the `.tar.gz` bundle and enable **Workspace Customizations**.

If you installed an earlier build under a different plugin ID, copy its settings entry under `PluginSettings.Plugins` to `workspace-customizations` before removing the old plugin. Disable the old plugin before enabling the new one to avoid duplicate launchers.

## Configure App Launchers

Open **System Console → Plugins → Workspace Customizations**. Under **App Launchers**, click **+ Add App** for each destination.

1. Enter a title and an HTTP or HTTPS URL.
2. Choose a launcher appearance. Use a text label, an image URL, or a Mattermost icon class such as `icon-web`. The App Bar uses a globe for the icon-class option.
3. Choose a placement and an **Open in** mode.
4. Click **Save**.

Launchers are enabled by default. To hide a launcher and keep its settings, clear its **Enabled** checkbox and save.

| Placement | Where to find it |
| --- | --- |
| Channel Header | In the channel header. If this plugin also has entries in the enabled App Bar, open the channel name menu and select **More actions**. |
| App Bar | At the right edge of Mattermost. If the Apps Bar is disabled, look in the channel header. |
| Team Menu (Left Sidebar) | Click the team name above the channel list. |

| Open in | Behavior |
| --- | --- |
| Right-Hand Sidebar | Embeds the page in the channel sidebar on the right. |
| Modal Overlay | Embeds the page in a dialog over Mattermost. |
| Current Browser Tab | Navigates the current tab to the URL. |
| New Browser Tab | Opens the URL in a new tab and keeps Mattermost open. |

For a quick setup, use **Reports** as the title and text label, `https://reports.example.com` as the URL, **Team Menu (Left Sidebar)** as the placement, and **New Browser Tab** as the mode.

### Troubleshooting

- To show the App Bar, set **System Console → Experimental → Features → Disable Apps Bar** to **False**.
- If an embedded page is blank or refuses to load, check whether the destination allows framing by your Mattermost origin. If framing is blocked, use **Current Browser Tab** or **New Browser Tab**. [Browser framing rules](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors)

## Development

Use Go 1.22 or later with the toolchain specified in `go.mod`, Node.js 20.11 from `.nvmrc`, npm, and Make. Run the commands from the repository root.

| Command | Purpose |
| --- | --- |
| `make dist` | Build and package the Go server and React webapp into `dist/`. |
| `make test` | Run the Go and webapp test suites. |
| `make check-style` | Validate the manifest and run lint and type checks. |
| `make apply` | Regenerate the Go and TypeScript manifests from `plugin.json`. |
| `make deploy` | Build, upload, and enable the plugin on a development server. |

For `make deploy`, enable plugin uploads and use Mattermost local mode or set `MM_SERVICESETTINGS_SITEURL` and `MM_ADMIN_TOKEN` in your shell.

The plugin manifest and System Console schema live in `plugin.json`. Server hooks and HTTP handlers live in `server/`, and the settings editor and launcher registrations live in `webapp/src/`. See [Repository Guidelines](AGENTS.md) for contributor conventions.

## Release

1. Set the release version in `plugin.json` and merge the changes into `main`.
2. On GitHub, open **Actions → Release plugin → Run workflow**, select `main`, and run it.
3. After the tests and build pass, download the Mattermost bundle from the new `v<version>` release.

## License

[Apache License 2.0](LICENSE).
