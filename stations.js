/*
  Station list for Bob's Scanner.

  Each station plays one of two ways:
  1. streamUrl is set  -> the app plays the audio itself, with its own big controls.
  2. streamUrl is ""   -> pressing Play opens Broadcastify's official player for
                          feedId in a new window (it may play a short ad first).

  To use direct audio, paste a stream URL you are permitted to use
  (for example from the Broadcastify developer API, or your own receiver)
  into streamUrl. Nothing else needs to change.

  Keep names short: they are shown very large.
  Feed pages: https://www.broadcastify.com/listen/ctid/1198
*/
window.STATIONS = [
  {
    id: "all-county",
    name: "All County",
    detail: "Sheriff, State Police, Fire and EMS together",
    feedId: 9809,
    streamUrl: ""
  },
  {
    id: "fire",
    name: "Fire",
    detail: "Fire dispatch, fire ground and tactical channels",
    feedId: 15129,
    streamUrl: ""
  },
  {
    id: "sheriff",
    name: "Sheriff",
    detail: "Frederick County Sheriff dispatch",
    feedId: 37408,
    streamUrl: ""
  },
  {
    id: "ambulance",
    name: "Ambulance",
    detail: "EMS channel 1, ambulance calls",
    feedId: 37416,
    streamUrl: ""
  }
];
