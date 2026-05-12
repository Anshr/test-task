# Live Video Processing with In-Flight Frame Transforms

## The Problem

You have a live camera stream. You want to burn overlays — timestamps, bounding boxes, object tracking data — **directly onto the video frames** before the viewer sees them.

The naive approach: render a `<canvas>` on top of a `<video>` with CSS. It looks right but it's a lie — the canvas and the video are two separate DOM layers. You cannot record it, stream it over WebRTC, or send it anywhere as a single composited signal.

The real approach: intercept the stream at the track level.

---

## The Architecture

```
Camera / WHEP stream
        │
        ▼
MediaStreamTrackProcessor     ← pulls raw VideoFrames off the track
        │
        ▼
  TransformStream              ← your transform function runs here,
        │                         frame by frame, in a WHATWG stream pipeline
        ▼
MediaStreamTrackGenerator     ← emits a brand-new MediaStreamTrack
        │
        ▼
  <video>.srcObject            ← the video element shows the processed output


MQTT broker (Intel SceneScape)
        │
        ├── scenescape/image/camera/cam1       → base64 processed frame
        └── scenescape/data/camera/person/...  → bounding box coordinates
```

The `<video>` element never knows its frames were tampered with. The processed track is a real `MediaStreamTrack` — it can be recorded, sent over WebRTC, or piped anywhere a normal track goes.

---

## Core: `createProcessedTrack`

```js
function createProcessedTrack({ track, transform }) {
  const trackProcessor = new MediaStreamTrackProcessor({ track });
  const trackGenerator = new MediaStreamTrackGenerator({ kind: track.kind });

  const transformer = new TransformStream({ transform });

  trackProcessor.readable
    .pipeThrough(transformer)
    .pipeTo(trackGenerator.writable);

  return trackGenerator;
}
```

Three browser primitives, one pipeline:

| Primitive | Role |
|---|---|
| `MediaStreamTrackProcessor` | Exposes the track as a WHATWG `ReadableStream<VideoFrame>` |
| `TransformStream` | Pluggable processing step — swap the transform without touching the plumbing |
| `MediaStreamTrackGenerator` | Accepts `VideoFrame`s via a `WritableStream` and re-emits a live `MediaStreamTrack` |

---

## A Transform: Overlay Text on Every Frame

```js
function showText({ txtColor, txtFontSize, bgColor, position }) {
  const canvas = new OffscreenCanvas(1, 1);  // off-screen — no DOM, no reflow
  const ctx = canvas.getContext('2d');

  return function transform(frame, controller) {
    canvas.width  = frame.displayWidth;
    canvas.height = frame.displayHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frame, 0, 0, canvas.width, canvas.height); // blit the original frame

    // ... draw overlays on ctx ...

    const newFrame = new VideoFrame(canvas, { timestamp: frame.timestamp });

    frame.close();                // explicit memory management — VideoFrames are GPU resources
    controller.enqueue(newFrame); // push the modified frame downstream
  }
}
```

Key details:
- **`OffscreenCanvas`** — no DOM involvement, runs off the main thread if needed
- **`frame.timestamp`** — preserved exactly so A/V sync and recording stay intact
- **`frame.close()`** — mandatory; `VideoFrame` holds a reference to a GPU texture, leaking them stalls the pipeline

---

## Wiring It to a WebRTC Stream (WHEP)

The same transform drops straight onto a remote WebRTC track — the overlay fires on footage arriving from a camera server, not just a local webcam:

```js
async ontrackCallback(evt) {
  const processedTrack = createProcessedTrack({
    track: evt.track,
    transform: (frame, controller) =>
      this.transformFn(frame, controller, this.baseTimestamp),
  });

  this.video.srcObject = new MediaStream([processedTrack]);
}
```

`WHEPClient` handles the full WebRTC handshake — `OPTIONS` for ICE servers from the `Link` header, `POST` SDP offer, `PATCH` trickle ICE candidates, `DELETE` on session teardown — so the transform is the only thing you need to think about.

---

## Data Channel: MQTT from Intel SceneScape

Intel SceneScape runs computer vision on the edge. It publishes results over MQTT:

```
scenescape/image/camera/cam1            → base64-encoded processed frame (with CV annotations)
scenescape/data/camera/person/cam1      → JSON: bounding box coordinates per detected person
scenescape/cmd/camera/cam1             ← commands sent TO the camera (e.g. "getimage")
```

The React side subscribes and renders frames directly to a `<canvas>`:

```js
const handleMQTTMessage = (topic, message) => {
  const { image } = JSON.parse(new TextDecoder().decode(message));
  const img = new Image();
  img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.src = image; // base64 PNG/JPEG
};
```

---

## What This Enables: Bounding Boxes on Live Frames

The transform receives bounding box data from MQTT and draws it onto each `VideoFrame` as it passes through the pipeline:

```
MQTT message: { persons: [{ x, y, w, h, id, confidence }] }
                              ↓
                   transform(frame, controller)
                              ↓
              ctx.drawImage(frame, ...)        ← blit original
              ctx.strokeRect(x, y, w, h)       ← draw box
              ctx.fillText(`${id} ${conf}`, x, y)
                              ↓
              new VideoFrame(canvas, { timestamp: frame.timestamp })
```

The compositing happens **inside the stream**, not on top of it. Record the output — the boxes are burned in. Send it over WebRTC — the viewer sees boxes. No CSS tricks.

---

## Stack

| Layer | Technology |
|---|---|
| Video ingestion | WHEP (WebRTC HTTP Egress Protocol) |
| Frame processing | Insertable Streams — `MediaStreamTrackProcessor` / `TransformStream` / `MediaStreamTrackGenerator` |
| Off-thread compositing | `OffscreenCanvas` + Canvas 2D API |
| Edge CV data | Intel SceneScape → MQTT (WebSocket transport) |
| 3D scene | React Three Fiber + `useFrame` |
| Signaling (demo) | Socket.IO mesh — offer / answer / trickle ICE |
