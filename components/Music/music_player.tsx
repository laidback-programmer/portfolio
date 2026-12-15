"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Check, ChevronDown, Music2, Pause, Play } from "lucide-react";
import { useMediaQuery } from "@/lib/use-media-query";

// Add your songs and cover images to the public folder.
type Track = {
  id: string;
  title: string;
  artist: string;
  src: string;
  cover: string;
};

const TRACKS: Track[] = [
  {
    id: "on-my-way",
    title: "On My Way",
    artist: "Hostel Dayz",
    src: "/music/On-My-Way.mp3",
    cover: "/music/music_covers/on-my-way-cover.webp",
  },
  {
    id: "light-switch",
    title: "Light Switch",
    artist: "Charlie Puth",
    src: "/music/Charlie_Puth-Light_Switch.mp3",
    cover: "/music/music_covers/light-switch-cover.webp",
  },
  {
    id: "Wham-bam-Shang-A-Lang",
    title: "Wham Bam Shang A Lang",
    artist: "Silver",
    src: "/music/Wham-Bam-Shang-A-Lang.mp3",
    cover: "/music/music_covers/wham-bam-shang-a-lang.webp",
  },
  {
    id: "Back-In-Black",
    title: "Back in Black",
    artist: "AC/DC",
    src: "/music/Back-In-Black.mp3",
    cover: "/music/music_covers/acdc-cover-image.webp",
  },
];

const BARS = 100;

// 0 to 1. This scales the visitor's system volume, so 0.25 is a quarter of whatever it's set to
const VOLUME = 0.25;

// Circumference of the progress ring on the docked disc (radius 26)
const RING = 2 * Math.PI * 26;

// Used to know when we are on the client, so the portal is safe to render
const subscribeNoop = () => () => {};

// Placeholder waveform before the real audio is decoded.
const PLACEHOLDER = Array.from(
  { length: BARS },
  (_, i) => 0.2 + ((((i + 1) * 7919) % 97) / 97) * 0.8,
);

// Extract one loudness value per bar.
async function readWave(src: string) {
  const res = await fetch(src);

  if (!res.ok) {
    throw new Error("File not found");
  }

  const decoder = new OfflineAudioContext(1, 1, 8000);
  const decoded = await decoder.decodeAudioData(await res.arrayBuffer());
  const samples = decoded.getChannelData(0);

  const levels = Array.from({ length: BARS }, (_, i) => {
    const start = Math.floor((i * samples.length) / BARS);
    const end = Math.floor(((i + 1) * samples.length) / BARS);

    let sum = 0;
    let count = 0;

    for (let j = start; j < end; j++) {
      sum += samples[j] ** 2;
      count++;
    }

    return count ? Math.sqrt(sum / count) : 0;
  });

  const max = Math.max(...levels) || 1;

  return levels.map((v) => Math.max(0.06, v / max));
}

// Animated waveform.
function Waveform({
  levels,
  progress,
  playing,
}: {
  levels: number[];
  progress: number;
  playing: boolean;
}) {
  return (
    <>
      <style>{`
        @keyframes music-wave-pulse {
          0% { transform: scaleY(0.55); }
          100% { transform: scaleY(1.2); }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-music-player] *, [data-music-player] { transition: none !important; }
        }
      `}</style>

      <svg
        viewBox={`0 0 ${BARS * 2} 40`}
        preserveAspectRatio="none"
        aria-hidden
        className="block h-full w-full"
      >
        {levels.map((level, i) => {
          const h = level * 19;
          const x = i * 2 + 0.5;

          return (
            <g
              key={i}
              style={{
                fill: "currentColor",
                opacity: ((i + 0.5) / BARS) * 100 <= progress ? 1 : 0.3,
                transformBox: "fill-box",
                transformOrigin: "center",
                animation: playing
                  ? `music-wave-pulse ${550 + (i % 6) * 90}ms ease-in-out infinite alternate`
                  : "none",
                animationDelay: playing ? `-${(i % 12) * 70}ms` : "0ms",
              }}
            >
              <rect x={x} y={20 - h} width={1} height={h} />
              <rect x={x} y={20} width={1} height={h} opacity={0.7} />
            </g>
          );
        })}
      </svg>
    </>
  );
}

export function MusicPlayer({ className = "" }: { className?: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const pendingSeek = useRef<number | null>(null);
  const waveRequested = useRef<string | null>(null);

  const [currentTrack, setCurrentTrack] = useState(TRACKS[0]);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [wave, setWave] = useState(PLACEHOLDER);
  // true once the full bar has scrolled out of view
  const [docked, setDocked] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const desktop = useMediaQuery("(min-width: 48rem)");

  useEffect(() => {
    const update = () => setDocumentVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  // Dock into a disc when the bar leaves the screen
  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;

    const observer = new IntersectionObserver(
      ([entry]) => setDocked(!entry.isIntersecting),
      { threshold: 0 },
    );

    observer.observe(slot);
    return () => observer.disconnect();
  }, []);

  // Close dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  // Start at a low volume on load; if the browser blocks it, start on the first click or key press
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.volume = VOLUME;
    let disposed = false;

    const events = ["click", "keydown"] as const;

    function removeListeners() {
      events.forEach((name) =>
        window.removeEventListener(name, startOnGesture),
      );
    }

    function startOnGesture(event: Event) {
      // Let the player's own buttons (bar and disc) handle themselves
      if ((event.target as Element | null)?.closest("[data-music-player]"))
        return;
      a!
        .play()
        .then(removeListeners)
        .catch(() => {});
    }

    a.play().catch(() => {
      if (!disposed) events.forEach((name) => window.addEventListener(name, startOnGesture));
    });

    return () => {
      disposed = true;
      removeListeners();
    };
  }, []);

  // Load the current track's waveform only when playback starts.
  const loadWave = () => {
    const src = currentTrack.src;

    if (waveRequested.current === src) return;

    waveRequested.current = src;

    readWave(src)
      .then((levels) => {
        // Ignore results from a previously selected track.
        if (waveRequested.current === src) {
          setWave(levels);
        }
      })
      .catch(() => {
        if (waveRequested.current === src) {
          waveRequested.current = null;
        }
      });
  };

  // Play or pause.
  const toggle = () => {
    const a = audio.current;

    if (!a) return;

    if (playing) {
      a.pause();
    } else {
      a.play().catch(() => setPlaying(false));
    }
  };

  // Select another song and start playing it.
  const selectTrack = (track: Track) => {
    setMenuOpen(false);

    if (track.id === currentTrack.id) return;

    const a = audio.current;

    setCurrentTrack(track);
    setProgress(0);
    setPlaying(false);
    setFailed(false);
    setCoverFailed(false);
    setWave(PLACEHOLDER);

    pendingSeek.current = null;
    waveRequested.current = null;

    if (a) {
      a.pause();
      a.src = track.src;
      a.load();

      a.play().catch(() => setPlaying(false));
    }
  };

  // Seek through the waveform.
  const seek = (value: number) => {
    const a = audio.current;

    if (!a) return;

    setProgress(value);
    loadWave();

    if (a.readyState > 0 && Number.isFinite(a.duration) && a.duration > 0) {
      a.currentTime = (value / 100) * a.duration;
    } else {
      pendingSeek.current = value;

      if (a.networkState !== a.NETWORK_LOADING) {
        a.preload = "metadata";
        a.load();
      }
    }
  };

  const spinStyle = {
    animationDuration: "3.5s",
    animationTimingFunction: "linear",
    animationPlayState: playing && !reduced && documentVisible ? "running" : "paused",
  } as const;

  return (
    <>
      {/* The audio element lives here, so it keeps playing when the view changes */}
      <audio
        ref={audio}
        src={currentTrack.src}
        preload="none"
        onPlay={() => {
          setPlaying(true);
          loadWave();
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setProgress(0);
        }}
        onError={() => setFailed(true)}
        onLoadedMetadata={(e) => {
          if (pendingSeek.current === null) return;

          const a = e.currentTarget;

          if (a.duration) {
            a.currentTime = (pendingSeek.current / 100) * a.duration;
          }

          pendingSeek.current = null;
        }}
        onTimeUpdate={(e) => {
          const a = e.currentTarget;

          if (a.duration && pendingSeek.current === null) {
            setProgress((a.currentTime / a.duration) * 100);
          }
        }}
      />

      {/* Full bar (stays in the hero layout) */}
      <div ref={slotRef} className="w-full">
        <div
          role="group"
          aria-label="Music player"
          data-music-player
          className={`
            relative flex w-full items-center gap-2.5
            rounded-full border-2 border-hero-fg
            bg-hero-surface py-2 pl-2.5 pr-2
            text-hero-fg
            shadow-[0_14px_24px_rgba(0,0,0,0.12)]
            transition-colors duration-500
            md:gap-3 md:py-2.5 md:pl-3 md:pr-3
            ${className}
          `}
        >
          {/* Play / Pause button */}
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause" : "Play"}
            className="
              grid h-11 w-11 shrink-0 place-items-center
              rounded-full bg-hero-fg text-hero-bg
              transition-opacity duration-300
              hover:opacity-80
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-hero-fg
              md:h-11 md:w-11
            "
          >
            {playing ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 fill-current" />
            )}
          </button>

          {/* Spinning album artwork / vinyl */}
          <div
            className="
              relative h-11 w-11 shrink-0
              rounded-full bg-hero-fg p-[3px]
              shadow-sm
              md:h-12 md:w-12
            "
          >
            <div
              className="relative h-full w-full animate-spin overflow-hidden rounded-full"
              style={{ ...spinStyle, animationPlayState: docked ? "paused" : spinStyle.animationPlayState }}
            >
              {!coverFailed ? (
                <Image
                  src={currentTrack.cover}
                  alt={`${currentTrack.title} album artwork`}
                  loading="eager"
                  fill
                  sizes="48px"
                  className="rounded-full object-cover"
                  onError={() => setCoverFailed(true)}
                />
              ) : (
                <div className="grid h-full w-full place-items-center rounded-full bg-hero-track">
                  <Music2 className="h-5 w-5 text-hero-fg" />
                </div>
              )}
            </div>

            {/* Vinyl spindle */}
            <span
              className="
                pointer-events-none absolute left-1/2 top-1/2
                h-2 w-2 -translate-x-1/2 -translate-y-1/2
                rounded-full border border-hero-bg
                bg-hero-fg
              "
            />
          </div>

          {/* Waveform */}
          {failed ? (
            <p className="min-w-0 flex-1 text-center text-[10px] text-hero-muted">
              Unable to load track
            </p>
          ) : (
            <div
              className="
                relative h-11 min-w-11 flex-1
                rounded-sm
                has-[:focus-visible]:outline-1
                has-[:focus-visible]:outline-hero-fg
              "
            >
              <Waveform levels={wave} progress={progress} playing={playing && !docked && !reduced && desktop && documentVisible} />

              {/* Dotted progress line */}
              <span
                aria-hidden
                className="
                  absolute -inset-x-1 top-1/2
                  -translate-y-1/2
                  border-t-2 border-dotted border-hero-fg/30
                "
              />

              {/* Progress indicator */}
              <span
                aria-hidden
                className="
                  absolute top-1/2 h-3 w-3
                  -translate-x-1/2 -translate-y-1/2
                  rounded-full bg-hero-fg
                "
                style={{ left: `${progress}%` }}
              />

              {/* Invisible seek slider */}
              <input
                type="range"
                min={0}
                max={100}
                step={0.5}
                value={progress}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Seek"
                className="
                  absolute inset-0 m-0 h-full w-full
                  cursor-pointer appearance-none opacity-0
                  [&::-moz-range-thumb]:w-px
                  [&::-webkit-slider-thumb]:h-10
                  [&::-webkit-slider-thumb]:w-px
                  [&::-webkit-slider-thumb]:appearance-none
                "
              />
            </div>
          )}

          {/* Song selection dropdown */}
          <div ref={menuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Choose a song"
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              className="
                grid h-11 w-11 place-items-center
                rounded-full border border-transparent
                transition-all duration-200
                hover:border-hero-fg
                hover:bg-hero-track
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-hero-fg
              "
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown menu */}
            {menuOpen && (
              <div
                role="listbox"
                aria-label="Select a song"
                className="
                  absolute right-0 top-full z-[60] mt-3
                  w-[min(16rem,calc(100svw-2.5rem))] overflow-hidden rounded-2xl
                  border border-hero-fg
                  bg-hero-surface p-2 text-hero-fg
                  shadow-[0_12px_35px_rgba(0,0,0,0.16)]
                "
              >
                <p className="px-3 pb-2 pt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-hero-muted">
                  Select a track
                </p>

                <div className="space-y-1">
                  {TRACKS.map((track) => {
                    const selected = track.id === currentTrack.id;

                    return (
                      <button
                        key={track.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => selectTrack(track)}
                        className={`
                          flex w-full items-center gap-3
                          rounded-xl p-2 text-left
                          transition-colors duration-200
                          ${selected ? "bg-hero-track" : "hover:bg-hero-track/50"}
                        `}
                      >
                        <Image
                          src={track.cover}
                          alt=""
                          width={36}
                          height={36}
                          sizes="36px"
                          className="h-9 w-9 shrink-0 rounded-lg object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold">
                            {track.title}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-hero-muted">
                            {track.artist}
                          </p>
                        </div>

                        {selected && <Check className="h-4 w-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Docked disc: shown after scrolling past the hero */}
      {mounted &&
        createPortal(
          <button
            type="button"
            data-music-player
            onClick={toggle}
            aria-label={playing ? "Pause music" : "Play music"}
            aria-hidden={!docked}
            tabIndex={docked ? 0 : -1}
            className={`
              group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-[70]
              h-12 w-12 rounded-full
              bg-hero-surface text-hero-fg
              shadow-[0_8px_20px_rgba(0,0,0,0.35)]
              transition duration-500 ease-out
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-hero-fg
              md:bottom-6 md:left-6 md:h-14 md:w-14
              ${
                docked
                  ? "translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none translate-y-6 scale-50 opacity-0"
              }
            `}
          >
            {/* Progress ring */}
            <svg
              viewBox="0 0 56 56"
              aria-hidden
              className="absolute inset-0 h-full w-full -rotate-90"
            >
              <circle
                cx="28"
                cy="28"
                r="26"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                opacity="0.25"
              />
              <circle
                cx="28"
                cy="28"
                r="26"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={`${(progress / 100) * RING} ${RING}`}
              />
            </svg>

            {/* Spinning cover */}
            <span className="absolute inset-[5px] overflow-hidden rounded-full bg-hero-fg">
              <span
                className="relative block h-full w-full animate-spin"
                style={{ ...spinStyle, animationPlayState: docked ? spinStyle.animationPlayState : "paused" }}
              >
                {!coverFailed ? (
                  <Image
                    src={currentTrack.cover}
                    alt=""
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                ) : (
                  <span className="grid h-full w-full place-items-center bg-hero-track">
                    <Music2 className="h-5 w-5 text-hero-fg" />
                  </span>
                )}
              </span>
            </span>

            {/* Vinyl spindle */}
            <span
              aria-hidden
              className="
                pointer-events-none absolute left-1/2 top-1/2
                h-2 w-2 -translate-x-1/2 -translate-y-1/2
                rounded-full border border-hero-bg
                bg-hero-fg
              "
            />

            {/* Play / pause icon: always visible while paused, on hover while playing */}
            <span
              aria-hidden
              className={`
                absolute inset-[5px] grid place-items-center rounded-full
                bg-black/45 text-white transition-opacity duration-200
                ${playing ? "opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100" : "opacity-100"}
              `}
            >
              {playing ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="h-4 w-4 fill-current" />
              )}
            </span>
          </button>,
          document.body,
        )}
    </>
  );
}
 
