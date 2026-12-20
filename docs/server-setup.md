# Setting up your /citadel server

The /citadel server is a [Jellyfin](https://jellyfin.org) 12 media server, optionally with the /citadel look for its web pages. Run it on a PC or NAS that stays on, connected to your home network (wired is best for 4K).

## 1. Install the server

Download Jellyfin Server **12.x** for your system from [jellyfin.org/downloads](https://jellyfin.org/downloads/server): Windows, macOS, Linux and Docker (Unraid, Synology, TrueNAS and others) are all covered. Follow the installer, then open `http://localhost:8096` on that machine.

The setup wizard asks for:
- **A server name.** Anything you like, for example "citadel".
- **An administrator account.** Use a strong password; this account can change everything.
- **A media library.** Add one with content type **Movies**, pointing at the folder where your films will live (step 2).
- **Remote access.** Leave **Allow remote connections** off unless you know you need it (see Security below).

## 2. Add your films

Put each film in its own folder, named with the title and year:

```
Movies/
  Big Buck Bunny (2008)/
    Big Buck Bunny (2008).mkv
  Sintel (2010)/
    Sintel (2010).mkv
```

- Most formats work: MKV, MP4, MOV, with 4K HDR10, Dolby Vision, Dolby TrueHD / Atmos, DTS and so on. Whether the TV plays a format directly depends on the TV model.
- If a film is matched wrongly, add its TMDb ID to the folder name: `Sintel (2010) [tmdbid-45745]`.
- The server scans the folder on its own. To force a scan: **Dashboard → Libraries → Scan All Libraries**.
- Only add films you own or have the right to copy.

## 3. Create a user for the TV

**Dashboard → Users → +**: give the user a name and password, and give it access to the Movies library. Use this user on the TV, not the administrator.

## 4. Connect the TV

1. Find the server's address on your network: on Windows, run `ipconfig` and use the IPv4 address (for example `192.168.1.50`).
2. On the TV, open /citadel, choose **Add Server**, and enter `http://192.168.1.50:8096` (your address).
3. Sign in with the user from step 3.

Give the server a fixed address in your router (a "DHCP reservation"), so the TV can still find it after a restart.

## 5. Optional: the /citadel look for the server's web pages

The TV app already has the /citadel design. To give the same look to the server's own web pages (browser and phone), build a /citadel copy of the server's web client and tell the server to use it.

Needs Python 3 with `pip install pillow numpy`.

```powershell
python branding\make_web.py "C:\Program Files\Jellyfin\Server\jellyfin-web" citadel-web
```

That copies the server's web client into `citadel-web/` and adds the /citadel logo, name and design. Jellyfin itself and its API are unchanged, so every Jellyfin app keeps working.

**Windows service:** add `--webdir` with the full path of `citadel-web` to the service's start parameters, then restart. For the default install, in an administrator PowerShell:

```powershell
& "C:\Program Files\Jellyfin\Server\nssm.exe" set JellyfinServer AppParameters '--service --datadir C:\ProgramData\Jellyfin\Server --webdir C:\path\to\citadel-web'
```

```powershell
Restart-Service JellyfinServer
```

To undo, run the same command without `--webdir …`, then restart.

**Docker:** copy the image's web client out (`docker cp jellyfin:/jellyfin/jellyfin-web ./jellyfin-web`), run `python branding/make_web.py ./jellyfin-web ./citadel-web`, then mount `./citadel-web` read-only at `/jellyfin/jellyfin-web` in the container. These paths are for the official image and haven't been tested yet.

Rebuild `citadel-web` after every server upgrade, so it matches the new version.

## Security

- **Keep the server on your home network.** Don't forward port 8096 on your router. To watch away from home, use a VPN into your home network (for example Tailscale or WireGuard) instead of opening the server to the internet.
- Use strong passwords, and give the TV and family members their own non-admin users.
- Keep the server updated: **Dashboard → General** shows the version. Rebuild `citadel-web` after updating.
