# /citadel

A home cinema you run yourself: keep your films on a server in your own home, and watch them on your Samsung TV in full quality, including 4K HDR.

/citadel has two parts:

| Part | What it is | Folder |
|---|---|---|
| **Server** | A [Jellyfin](https://jellyfin.org) media server on a PC or NAS in your home. It holds your films and streams them on your network. /citadel adds its own look to the server's web pages. | `branding/`, [docs/server-setup.md](docs/server-setup.md) |
| **TV app** | The /citadel app for Samsung Smart TVs (Tizen). You can get it from the Samsung TV app store, or build it from this repo. | `tizen/`, [tizen/README.md](tizen/README.md) |

/citadel holds no films. You add your own files to your own server.

## Quick start

1. **Set up the server**: [docs/server-setup.md](docs/server-setup.md). Install the server, add a Movies folder, copy your films in, and create a user.
2. **Get the TV app**: install /citadel from the Samsung TV app store, or build and install it yourself ([tizen/README.md](tizen/README.md)).
3. **Connect**: open /citadel on the TV, choose **Add Server**, enter `http://<your-server-ip>:8096`, and sign in.

## What's in this repo

- `tizen/`: the TV app. It's based on [jellyfin-tizen](https://github.com/jellyfin/jellyfin-tizen) and wraps the [jellyfin-web](https://github.com/jellyfin/jellyfin-web) interface, with /citadel's name, logo, launch intro and interface design. jellyfin-web is not changed; the build adds the design on top.
- `branding/ui/`: the interface design (CSS, plus small scripts where CSS can't do it). `approved.json` lists the options that go into the builds. The TV app and the server's web pages use the same files.
- `branding/make_web.py`: makes `citadel-web/`, the server's web client with the /citadel logo, name and design, for the server's `--webdir` option.
- `branding/make_assets.py`: makes the wordmark, splash and logo stylesheet from the intro video.

## Licences

- The TV app (`tizen/`) and /citadel's own code are under the [Mozilla Public License 2.0](LICENSE), like jellyfin-tizen.
- jellyfin-web, which the TV build includes, is under the GNU General Public License v2.0. Its source is at [github.com/jellyfin/jellyfin-web](https://github.com/jellyfin/jellyfin-web) (the TV app 1.0.0 uses commit `3e18d72` of `release-12.z`).
- The /citadel name, wordmark, icons and launch intro identify this project. Please don't use them for a different product.

Jellyfin is a trademark of the Jellyfin project. /citadel is an independent project, not made or endorsed by the Jellyfin project.
