# Bob's Scanner

A very simple police, fire and EMS scanner for Frederick County, Maryland, designed for a listener with glaucoma who sees out of one eye.

The whole interface is built for low vision: big text in heavy type, high contrast with little glare, one centered column, and buttons that always stay in the same place.

## What it does

- One big **Play / Pause** button, with **Previous station** and **Next station** buttons below it.
- A short station list: All County, Fire, Sheriff, Ambulance.
- **Settings** has just two buttons:
  - **Text size**: Large, Larger (the default) or Largest.
  - **Colors**: Yellow on black (the default) or Black on cream.

  The app remembers both choices on the device.
- Play/pause and next/previous work from the lock screen and from headphones.
- It can be installed to the home screen. It opens full screen with a black bar and a black splash screen.
- There are no volume controls (the phone's buttons handle volume), no ads, no pop-ups and no animations.

## Where the audio comes from

Broadcastify carries the Frederick County feeds:

| Station   | Broadcastify feed |
|-----------|-------------------|
| All County | [9809](https://www.broadcastify.com/listen/feed/9809): Sheriff, State Police, Fire and EMS |
| Fire       | [15129](https://www.broadcastify.com/listen/feed/15129): Fire dispatch and tactical channels |
| Sheriff    | [37408](https://www.broadcastify.com/listen/feed/37408): FCSO Dispatch 1 |
| Ambulance  | [37416](https://www.broadcastify.com/listen/feed/37416): Fire/EMS 9B EMS 1 |

Broadcastify doesn't offer direct stream links for free listeners, and it doesn't allow its player to be embedded. So each station plays in one of two ways, set in [`stations.js`](stations.js):

1. **`streamUrl` is set:** the app plays the audio itself, using its own big controls.
2. **`streamUrl` is empty (the default):** pressing Play opens Broadcastify's official player in a new window. It may play a short ad first.

To switch a station to direct audio, paste a stream URL you're permitted to use into its `streamUrl`. That could come from the [Broadcastify developer API](https://www.broadcastify.com/api/) or from your own receiver, such as an SDR streaming to Icecast. No other changes are needed.

The Sheriff and Ambulance feeds had no listeners when this was set up and may be offline at times.

## Running it

It's plain HTML, CSS and JavaScript, with no build step.

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765.

## Hosting

Any static host that serves over HTTPS will work, for example Netlify, Cloudflare Pages, or GitHub Pages. HTTPS is needed for home-screen install and the offline service worker. GitHub Pages on a **private** repo requires a paid GitHub plan.

After hosting it, open the page on the phone and choose **Share → Add to Home Screen** (iPhone) or **Install app** (Android).

## Files

- `index.html`: the page
- `styles.css`: colors, sizes and layout for both themes
- `app.js`: playback, settings and lock-screen controls
- `stations.js`: the station list (edit this one)
- `manifest.webmanifest`, `sw.js`, `icons/`: home-screen app support
