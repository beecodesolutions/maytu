import type { ReactNode } from 'react'
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion'
import { fps, viewport } from './capture-data'
import { Notebook } from './notebook'
import { BrandedClosing, FixedWordmark } from './payments-trial'
import { formatTourMoney } from './rodrigo-copy'
import { color, LocalFonts, sans, serif } from './visuals'
import { weekendCopy, weekendStory } from './weekend-copy'
import {
  weekendDuration,
  weekendScenes,
  type WeekendClip,
  type WeekendScene,
  type WeekendTake,
} from './weekend-data'

const frames = (seconds: number) => Math.round(fps * seconds)
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) }
const panel = { top: 435, height: 1355 }

function Title({ text }: { text: string }) {
  const seconds = useCurrentFrame() / fps
  const words = text.split(' ')
  const visible =
    1 + Math.floor(interpolate(seconds, [0.16, 1.12], [0, words.length], clamp))
  return (
    <div
      style={{
        position: 'absolute',
        left: 96,
        right: 96,
        top: 223,
        color: color.ink,
        font: `650 70px/1.08 "${serif}"`,
      }}
    >
      {words.map((word, index) => (
        <span
          key={index}
          style={{ visibility: index < visible ? 'visible' : 'hidden' }}
        >
          {word}
          {index < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </div>
  )
}

export function Chat() {
  const seconds = useCurrentFrame() / fps
  const timestamps = [1.05, 4.4]
  const typing =
    seconds < timestamps[0]! || (seconds >= 3.25 && seconds < timestamps[1]!)
  return (
    <div
      style={{
        position: 'absolute',
        left: 133,
        top: 255,
        width: 814,
        height: 1405,
        border: `17px solid ${color.ink}`,
        boxSizing: 'border-box',
        borderRadius: 74,
        background: color.sand,
        overflow: 'hidden',
        boxShadow: '0 30px 70px #253c3038',
        fontFamily: sans,
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 206,
          height: 31,
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          background: color.ink,
          borderRadius: '0 0 19px 19px',
        }}
      />
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          height: 177,
          boxSizing: 'border-box',
          padding: '37px 40px 0',
          background: color.forest,
          color: color.cream,
          fontSize: 52,
          fontWeight: 650,
        }}
      >
        <div
          style={{
            display: 'grid',
            placeItems: 'center',
            width: 76,
            height: 76,
            borderRadius: '50%',
            background: color.sage,
            color: color.forest,
            fontSize: 44,
          }}
        >
          {weekendStory.firstName[0]}
        </div>
        {weekendStory.firstName}
      </div>
      <div
        style={{
          display: 'grid',
          justifyItems: 'start',
          gap: 31,
          padding: '58px 40px',
        }}
      >
        {weekendCopy.chat.map((message, index) => {
          const start = timestamps[index]!
          if (seconds < start) return null
          const show = interpolate(seconds, [start, start + 0.27], [0, 1], ease)
          return (
            <div
              key={message}
              style={{
                width: '90%',
                boxSizing: 'border-box',
                padding: '28px 34px',
                borderRadius: '8px 30px 30px 30px',
                background: color.paper,
                color: color.ink,
                fontSize: 53,
                lineHeight: 1.18,
                boxShadow: '0 6px 24px #253c3014',
                opacity: show,
                transform: `translateY(${(1 - show) * 15}px)`,
              }}
            >
              {message}
            </div>
          )
        })}
        {typing && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 11,
              borderRadius: 30,
              padding: '14px 28px',
              background: color.paper,
              color: color.ink,
              fontSize: 34,
            }}
          >
            <div
              style={{ display: 'flex', gap: 7, marginRight: 10 }}
              aria-hidden
            >
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  style={{
                    background: color.forest,
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    opacity: 0.54 + 0.38 * Math.sin(seconds * 9 - index * 1.1),
                  }}
                />
              ))}
            </div>
            {weekendCopy.typing}
          </div>
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          width: 196,
          height: 8,
          bottom: 17,
          left: '50%',
          transform: 'translateX(-50%)',
          background: color.ink,
          borderRadius: 8,
        }}
      />
    </div>
  )
}

export function Ledger({
  departure,
  advance,
  showTitle = true,
}: {
  departure?: boolean
  advance?: number
  showTitle?: boolean
}) {
  const frame = useCurrentFrame()
  const push = interpolate(frame, [frames(2.25), frames(4.2)], [0, 1], ease)
  return (
    <>
      {showTitle && (
        <Title
          text={departure ? weekendCopy.departure : weekendCopy.notebookTitle}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: 15,
          top: 551,
          transform: `translateX(${(departure ? -62 : 25) * push}px) scale(${1 + 0.14 * push})`,
          transformOrigin: departure ? '75% 25%' : '28% 22%',
        }}
      >
        <Notebook
          story="rodrigo"
          isolated
          correctionsFrom={0}
          ledger={weekendCopy.notebook}
          rodrigoAdvance={advance}
        />
      </div>
    </>
  )
}

function RealScene({
  name,
  title,
  clip,
}: {
  name: WeekendScene
  title: string
  clip: WeekendClip
}) {
  const frame = useCurrentFrame()
  const seconds = frame / fps
  const readingTime = 2.65
  const clipLength = clip.end - clip.start
  const speed = Math.max(
    1,
    clipLength / (weekendScenes[name] - readingTime - 0.68),
  )
  const played = Math.max(0, seconds - readingTime) * speed
  const sourceTime = clip.start + played
  const settled = played >= clipLength
  const focus = clip.focus
  const focusStart = Math.max(0.45, clipLength / speed - 1.05)
  const focusMotion = focus
    ? interpolate(
        seconds,
        [readingTime + focusStart, readingTime + focusStart + 0.85],
        [0, 1],
        ease,
      )
    : 0
  const scale = (panel.height / viewport.height) * (1 + focusMotion * 0.4)
  const focusY = focus ? focus.y + focus.height / 2 : viewport.height / 2
  const offsetY =
    Math.max(
      0,
      Math.min(
        viewport.height * scale - panel.height,
        focusY * scale - panel.height * 0.51,
      ),
    ) * focusMotion
  const dim = interpolate(
    seconds,
    [readingTime - 0.32, readingTime + 0.2],
    [0.4, 0],
    ease,
  )
  const tap =
    !settled && seconds >= readingTime
      ? clip.taps.find(
          (cue) => sourceTime >= cue.time && sourceTime - cue.time < 0.42,
        )
      : undefined
  const img = { display: 'block', width: '100%', height: '100%' }
  return (
    <>
      <Title text={title} />
      <div
        style={{
          position: 'absolute',
          left: (1080 - viewport.width * scale) / 2,
          top: panel.top,
          height: panel.height,
          width: viewport.width * scale,
          overflow: 'hidden',
          borderRadius: 26,
          background: color.paper,
          boxShadow: '0 16px 44px #253c3024',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -offsetY,
            width: viewport.width,
            height: viewport.height,
            transformOrigin: 'top left',
            transform: `scale(${scale})`,
          }}
        >
          {seconds < readingTime || settled ? (
            <Img
              src={staticFile(
                `weekend-${name}-${settled ? 'end' : 'start'}.png`,
              )}
              style={img}
            />
          ) : (
            <Sequence from={frames(readingTime)} layout="none">
              <OffthreadVideo
                src={staticFile('screen.mp4')}
                trimBefore={frames(clip.start)}
                playbackRate={speed}
                muted
                style={img}
              />
            </Sequence>
          )}
          {focus && (name === 'balance' || name === 'today') && (
            <div
              style={{
                position: 'absolute',
                left: focus.x - 2,
                top: focus.y,
                width: focus.width + 4,
                height: focus.height,
                borderRadius: 9,
                background: '#ffedaa',
                mixBlendMode: 'multiply',
                boxShadow: '0 0 10px #efc65377',
                opacity: focusMotion * 0.79,
              }}
            />
          )}
          {tap && (
            <div
              style={{
                position: 'absolute',
                left: tap.rect.x + tap.rect.width / 2,
                top: tap.rect.y + tap.rect.height / 2,
                width: 21,
                height: 21,
                transform: 'translate(-50%, -50%)',
                border: `2px solid ${color.forest}`,
                background: '#f5e7d066',
                borderRadius: '50%',
                opacity: interpolate(
                  sourceTime - tap.time,
                  [0, 0.1, 0.42],
                  [0.65, 0.8, 0],
                  clamp,
                ),
              }}
            />
          )}
        </div>
        <AbsoluteFill
          style={{
            backgroundColor: color.sand,
            opacity: dim,
            pointerEvents: 'none',
          }}
        />
      </div>
      {name === 'options' && seconds > 4.35 && (
        <div
          style={{
            position: 'absolute',
            bottom: 166,
            right: 96,
            padding: '23px 35px',
            borderRadius: 25,
            color: color.ink,
            background: '#E1EAD9',
            boxShadow: '0 6px 20px #253c3017',
            font: `650 43px "${sans}"`,
          }}
        >
          {weekendCopy.choice}
        </div>
      )}
    </>
  )
}

const joined = (lines: string[]) => lines.join('\n')

export function WeekendTour({
  take,
  audio,
}: {
  take?: WeekendTake
  audio?: ReactNode
}) {
  const inverse = useCurrentFrame() >= frames(weekendDuration - 4)
  const parts = [
    { name: 'chat', duration: 8, content: <Chat /> },
    { name: 'notebook', duration: 7, content: <Ledger /> },
    ...(
      ['search', 'options', 'overview', 'unit', 'booking', 'arrival'] as const
    ).map((name) => ({
      name,
      duration: weekendScenes[name],
      content: take && (
        <RealScene
          name={name}
          title={weekendCopy[name]}
          clip={take.clips[name]}
        />
      ),
    })),
    {
      name: 'departure',
      duration: 6,
      content: <Ledger departure advance={take?.advance} />,
    },
    ...(['balance', 'payment', 'today'] as const).map((name) => ({
      name,
      duration: weekendScenes[name],
      content: take && (
        <RealScene
          name={name}
          title={
            name === 'balance'
              ? weekendCopy.balance(formatTourMoney(take.pending))
              : weekendCopy[name]
          }
          clip={take.clips[name]}
        />
      ),
    })),
    {
      name: 'closing',
      duration: 4,
      content: (
        <BrandedClosing
          message={
            <span style={{ whiteSpace: 'pre-line' }}>
              {joined(weekendCopy.closing)}
            </span>
          }
          descriptor={
            <span style={{ whiteSpace: 'pre-line' }}>
              {joined(weekendCopy.descriptor)}
            </span>
          }
          website={weekendCopy.website}
        />
      ),
    },
  ]
  let cursor = 0
  return (
    <AbsoluteFill style={{ backgroundColor: color.sand }}>
      <LocalFonts />
      {audio}
      {parts.map(({ name, duration, content }) => {
        const start = cursor
        cursor += frames(duration)
        return (
          <Sequence
            key={name}
            name={name}
            from={start}
            durationInFrames={frames(duration)}
          >
            {content}
          </Sequence>
        )
      })}
      <FixedWordmark inverse={inverse} />
    </AbsoluteFill>
  )
}
