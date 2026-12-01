'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type KeyboardEvent, type ComponentPropsWithoutRef } from 'react'
import styles from './family-book.module.css'

const reducedMotion = '(prefers-reduced-motion: reduce)'
const assetPath = '/family-book/'

export function FragmentLink(props: ComponentPropsWithoutRef<'a'>) {
  // Keep the native anchor's focus and URL behavior when the global Lenis handler is active.
  return <a {...props} onClickCapture={(event) => event.stopPropagation()} />
}

export function FamilyReel({ poster }: { poster: string }) {
  const reelRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  function toggleSound() {
    const reel = reelRef.current
    if (!reel) return

    reel.muted = !reel.muted
    if (!reel.muted && reel.paused) void reel.play().catch(() => {})
  }

  useEffect(() => {
    const reel = reelRef.current
    const motion = window.matchMedia(reducedMotion)
    if (!reel) return
    reel.controls = false
    reel.dataset.reelReady = ''
    if (motion.matches || window.matchMedia('(prefers-reduced-data: reduce)').matches) return
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.5) return

      observer.disconnect()
      if (!motion.matches && reel.paused && reel.currentTime === 0) {
        void reel.play().catch(() => {
          // Some in-app browsers require a tap. Native playback controls remain available.
        })
      }
    }, { threshold: 0.5 })

    observer.observe(reel)
    return () => observer.disconnect()
  }, [])

  return (
    <figure className={styles.reel}>
      <div className={styles.videoFrame}>
        <video
          ref={reelRef}
          aria-label="Family book film"
          className={styles.video}
          controls
          muted
          onPlaying={({ currentTarget }) => {
            currentTarget.controls = true
            if (document.activeElement === currentTarget.nextElementSibling) currentTarget.focus()
            currentTarget.dataset.reelStarted = ''
          }}
          onVolumeChange={({ currentTarget }) => setMuted(currentTarget.muted)}
          playsInline
          poster={poster}
          preload="none"
          width={760}
          height={760}
          src={`${assetPath}01-video.mp4`}
        >
          <a href={`${assetPath}01-video.mp4`}>Open the family book film</a>
        </video>
        <button
          className={styles.manualPlay}
          onClick={() => void reelRef.current?.play().catch(() => {})}
          type="button"
        >
          <span aria-hidden="true">▶</span> Play film
        </button>
      </div>
      <figcaption className={styles.reelCaption}>
        <span>The Jukebox and the Porch Light</span>
        <button className={styles.sound} onClick={toggleSound} type="button">
          {muted ? 'Play with sound' : 'Mute sound'}
        </button>
      </figcaption>
    </figure>
  )
}

export function MontyReveal() {
  const sceneRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const scene = sceneRef.current
    const motion = window.matchMedia(reducedMotion)
    if (!scene || motion.matches) return

    let active = true
    let revert: (() => void) | undefined
    const reset = () => revert?.()
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return

      observer.disconnect()
      void import('gsap').then(({ gsap }) => {
        if (!active || motion.matches) return

        const context = gsap.context(() => {
          gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: reset })
            .from('[data-clipping]', { duration: 0.85, xPercent: 32, yPercent: -17, scale: 1.21 })
            .from('[data-spread]', { duration: 0.68, opacity: 0, x: 18, scale: 0.97 }, 0.12)
        }, scene)

        revert = () => context.revert()
      })
    }, { threshold: 0.34 })

    observer.observe(scene)
    motion.addEventListener('change', reset)
    return () => {
      active = false
      observer.disconnect()
      motion.removeEventListener('change', reset)
      reset()
    }
  }, [])

  return (
    <figure className={styles.archive} ref={sceneRef}>
      <div className={styles.spread} data-spread>
        <Image unoptimized src={`${assetPath}03-monty.jpg`} width={1080} height={1080} alt="The family book spread titled Her name was Monty" />
      </div>
      <div className={styles.clipping} data-clipping>
        <Image unoptimized src={`${assetPath}cash-box.webp`} width={600} height={600} alt="The 1957 Cash Box clipping that lists her as Mrs. Elgie Overstreet" />
      </div>
      <figcaption className={styles.visuallyHidden}>The 1957 magazine clipping beside the book spread that gives Monty her own name.</figcaption>
    </figure>
  )
}

type SamplePage = { folio: number; alt: string }

export function BookPreview({ pages }: { pages: SamplePage[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLAnchorElement>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const [index, setIndex] = useState<number | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const current = index === null ? null : pages[index]
  const directory = `${assetPath}whitaker/`

  function turn(step: number) {
    if (index === null || !pages[index + step]) return
    setZoomed(false)
    setIndex(index + step)
  }

  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'Tab') {
      const stops = event.currentTarget.querySelectorAll<HTMLElement>('button, [tabindex="0"]')
      const first = stops[0]
      const last = stops[stops.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    } else if (!zoomed && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault()
      turn(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  return (
    <>
      <ol className={styles.pageWall} aria-label="Sample book pages" role="list">
        {pages.map(({ folio, alt }, position) => (
          <li key={folio}>
            <a className={styles.thumbnail} href={`${directory}${folio}.webp`} aria-haspopup="dialog"
              onClick={event => {
                if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !dialog.current) return
                event.preventDefault()
                opener.current = event.currentTarget
                setZoomed(false)
                setIndex(position)
                dialog.current.showModal()
              }}>
              <Image src={`${directory}thumbs/${folio}.webp`} alt={alt} width={512} height={512} unoptimized loading="lazy" />
              <span>Printed page {folio}</span>
            </a>
          </li>
        ))}
      </ol>

      <dialog className={styles.lightbox} ref={dialog} aria-label="Sample book reader"
        data-lenis-prevent onKeyDown={handleKeys} onClose={event => {
          // Native close events can arrive after a visitor has reopened another page.
          if (event.currentTarget.open) return
          setIndex(null)
          setZoomed(false)
          touchStart.current = null
          opener.current?.focus({ preventScroll: true })
        }}>
        <div className={styles.readerHeader}>
          <span>The Jukebox and the Porch Light</span>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        {current && index !== null && <>
          <div className={styles.readerSheet} data-zoomed={zoomed}
            role="region" aria-label="Book page" tabIndex={zoomed ? 0 : -1}
            onTouchStart={event => {
              const touch = event.touches[0]
              touchStart.current = !zoomed && event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
            }}
            onTouchCancel={() => { touchStart.current = null }}
            onTouchEnd={event => {
              const start = touchStart.current
              touchStart.current = null
              if (!start || event.touches.length || zoomed) return
              const touch = event.changedTouches[0]
              const dx = touch.clientX - start.x
              const dy = touch.clientY - start.y
              if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.4) turn(dx < 0 ? 1 : -1)
            }}>
            <Image key={current.folio} src={`${directory}${current.folio}.webp`} alt={current.alt} width={1600} height={1600} unoptimized loading="eager" />
          </div>
          <div className={styles.readerControls}>
            <button type="button" aria-label="Previous page" aria-disabled={index === 0} onClick={() => turn(-1)}>←</button>
            <span role="status" aria-atomic="true">Page {index + 1} of {pages.length}{' '}<small>Printed page {current.folio}</small></span>
            <button type="button" aria-label="Next page" aria-disabled={index === pages.length - 1} onClick={() => turn(1)}>→</button>
            <button type="button" onClick={() => setZoomed(!zoomed)}>{zoomed ? 'Fit page' : 'Zoom in'}</button>
          </div>
        </>}
      </dialog>
    </>
  )
}
