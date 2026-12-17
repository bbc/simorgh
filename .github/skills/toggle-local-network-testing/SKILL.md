---
name: toggle-local-network-testing
description: Adds or removes temporary local-network testing changes for Simorgh (including iOS testing), with OS-specific LAN IP discovery steps and snapshot caveats.
---

# Skill: Toggle Local-Network Testing Changes

## Purpose
Use this skill to safely switch Simorgh between:
- normal local development (`localhost`)
- local-network testing (for real devices like iOS on the same LAN)

This skill updates the two known files involved in LAN testing:
- `envConfig/local.env`
- `ws-nextjs-app/next.config.js`

## When to Use
Use this skill when:
- you need to test a branch on iOS or another physical device on your local network
- you need to revert back to normal localhost setup after device testing

## Important Notes
- Treat these changes as temporary, environment-specific edits.
- Do not commit machine-specific LAN IP values.
- Integration snapshots can change when `envConfig/local.env` points to a LAN IP instead of `localhost`.
- Some media/features depend on `.bbc.com` host context; ensure `localhost.bbc.com` resolves to your machine LAN IP on your local network (router DNS/host override).

## Step 1: Discover LAN IPv4 Address

### macOS
Preferred:
```bash
ipconfig getifaddr $(route get default | awk '/interface: / {print $2}')
```
Fallback:
```bash
ifconfig | awk '/inet / && $2 != "127.0.0.1" {print $2}'
```

### Linux
Preferred:
```bash
ip route get 1.1.1.1 | awk '{print $7; exit}'
```
Fallback:
```bash
hostname -I | awk '{print $1}'
```

### Windows (PowerShell)
Preferred:
```powershell
(Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254*' } |
  Sort-Object SkipAsSource |
  Select-Object -First 1 -ExpandProperty IPAddress)
```
Fallback:
```powershell
ipconfig
```

## Step 2A: Enable Local-Network Testing
Given `LAN_IP`, apply the following changes:

1. In `envConfig/local.env`:
- Set `SIMORGH_BASE_URL=http://LAN_IP:7080`
- Set `SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN=http://LAN_IP:7080`

2. In `ws-nextjs-app/next.config.js`:
- Add `LAN_IP` to `allowedDevOrigins`, keeping existing values (for example `localhost.bbc.com`).

Example target state:
```js
allowedDevOrigins: ['localhost.bbc.com', 'LAN_IP'],
```

## Step 2B: Remove Local-Network Testing Changes
Revert to default localhost setup:

1. In `envConfig/local.env`:
- Set `SIMORGH_BASE_URL=http://localhost:7080`
- Set `SIMORGH_PUBLIC_STATIC_ASSETS_ORIGIN=http://localhost:7080`

2. In `ws-nextjs-app/next.config.js`:
- Remove LAN IP entries from `allowedDevOrigins`
- Keep `localhost.bbc.com`

Example target state:
```js
allowedDevOrigins: ['localhost.bbc.com'],
```

## Validation Checklist
- [ ] Device on same LAN can load Simorgh via `http://LAN_IP:7080`
- [ ] `localhost.bbc.com` resolves to your LAN IP in local network DNS/router setup
- [ ] After reverting, both local.env URLs point to `localhost`
- [ ] After reverting, `allowedDevOrigins` no longer includes LAN IP
- [ ] Snapshot churn from LAN config is understood/handled before running integration snapshot updates
