# Now playing

Grow a mini player into the full player in one continuous morph, with a
waveform scrubber and artwork that slides in the direction you skip.

## When to use

- Media that keeps playing while people browse, such as music, podcasts, or
  audio lessons.
- A mini player bar that expands into a full player with artwork and a
  scrubber.

## When not to use

- A one-off overlay that is not a player — use a bottom sheet or dialog.
- Recording and playing back short voice notes — use a voice recorder.
- A plain seek bar without player chrome — use a slider.

## Installation

```bash
npx shadcn@latest add @arsh/now-playing
```

Requires the Arsh foundation tokens and `arsh-motion-tokens` bootstrap items,
plus the `motion` and `lucide-react` packages (declared in
`registry-item.json`).

## Usage

```tsx
import { useRef, useState } from "react";
import { NowPlaying } from "@/components/arsh/now-playing";

const tracks = [
  { id: "1", title: "Night Drive", artist: "Arsh Ensemble", duration: 212, artwork: "/covers/night-drive.jpg" },
  { id: "2", title: "Low Tide", artist: "Harbor", duration: 185, artwork: "/covers/low-tide.jpg" },
];

export function Player() {
  const audio = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  return (
    <>
      <audio
        ref={audio}
        src={`/audio/${tracks[index].id}.mp3`}
        autoPlay={playing}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
      />
      <NowPlaying
        tracks={tracks}
        index={index}
        onIndexChange={setIndex}
        playing={playing}
        onPlayingChange={(next) => {
          setPlaying(next);
          if (next) void audio.current?.play();
          else audio.current?.pause();
        }}
        currentTime={time}
        onSeek={(seconds) => {
          if (audio.current) audio.current.currentTime = seconds;
        }}
      />
    </>
  );
}
```

Playback also runs on a built-in clock, so the player works without audio;
wire the callbacks to a real audio element when needed.

## API reference

### NowPlaying

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tracks` (required) | `NowPlayingTrack[]` | – | The queue. `duration` is in seconds; `artwork` is an image URL. |
| `index` | `number` | – | Controlled position in the queue. |
| `defaultIndex` | `number` | `0` | Initial position when uncontrolled. |
| `onIndexChange` | `(index: number) => void` | – | Track changed by skip or track end. The queue wraps at both ends. |
| `playing` | `boolean` | – | Controlled playback state. |
| `defaultPlaying` | `boolean` | `false` | Initial playback state when uncontrolled. |
| `onPlayingChange` | `(playing: boolean) => void` | – | Called on play and pause. |
| `currentTime` | `number` | – | Position in seconds from real audio. The built-in clock keeps the waveform moving between updates; each new value corrects it. Ignored while dragging. |
| `onSeek` | `(seconds: number) => void` | – | Waveform drag end, each keyboard seek, and Previous restart. Set `audio.currentTime` here. |
| `defaultExpanded` | `boolean` | `false` | Starts as the full player. |
| `label` | `string` | `"Now playing"` | Accessible name of the player section. |
| `labels` | `Partial<NowPlayingLabels>` | – | Override control labels (`expand`, `collapse`, `previous`, `next`, `play`, `pause`, `position`, `playing`, `paused`). |
| `className` | `string` | – | Extra class on the root. |

### NowPlayingLevels

Three small level bars that dance while a track plays and rest while paused.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `playing` (required) | `boolean` | – | Bars move only while true. |
| `className` | `string` | – | Extra class on the bars. |

## Keyboard interactions

| Keys | Action |
| --- | --- |
| Enter / Space | Expand or collapse the player; activate play, pause, and skip. |
| ArrowLeft / ArrowRight / ArrowUp / ArrowDown | On the waveform, seek 5 seconds back or forward (mirrored in RTL). |
| PageUp / PageDown | On the waveform, seek 30 seconds. |
| Home / End | On the waveform, jump to the start or end. |
| Escape | Collapse the full player. |

## Accessibility

- The waveform is a slider with `aria-valuetext` such as "1:05 of 3:32".
- Expand and collapse buttons report `aria-expanded`. Focus moves to the
  collapse button on open and back to the mini bar on close.
- Previous restarts the current track when more than 3 seconds have played,
  and skips back otherwise. A restart calls `onSeek(0)`.
- The current track and play state are announced in a polite live region;
  artwork is decorative unless `artworkAlt` is set.

## Motion

- The mini bar morphs into the full player while the shell height springs to
  fit. In the full player, pulling the artwork down more than 70px or
  flicking it closes the player; an upward pull rubber-bands.
- Artwork slides and blurs in the direction you skip; the waveform stretches
  under a scrub and level bars dance while playing.
- Reduced motion replaces travel with short fades; the level bars hold still.

## Responsive & RTL

- The shell is `min(100%, 21rem)` wide; below 360px viewport width the mini
  bar hides the next button to fit.
- The expanded artwork uses `touch-action: none` for the pull-down gesture,
  while the waveform keeps `pan-y` so the page still scrolls.
- Layout, progress, artwork slide, and seek keys mirror in `dir="rtl"`;
  Latin titles and times are bidi-isolated.

## Notes for AI agents

- Choose it for media that keeps playing while people browse. For a one-off
  overlay use a bottom sheet or dialog.
- Playback runs on an internal clock, so it works without audio; wire
  `onPlayingChange`, `onIndexChange`, and `onSeek` to a real audio element
  when needed, and feed `currentTime` back from `timeupdate`.
- Do not invent props beyond the table above.
