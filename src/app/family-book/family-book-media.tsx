'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'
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
  const trackRef = useRef<HTMLOListElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const [enlarged, setEnlarged] = useState(false)
  const current = pages[index]
  const imagePath = (folio: number) => `${assetPath}whitaker/${folio}.webp`

  useEffect(() => {
    trackRef.current?.setAttribute('data-enhanced', '')
  }, [])

  function go(direction: number) {
    const track = trackRef.current
    if (!track || !track.clientWidth) return
    const from = Math.round(track.scrollLeft / track.clientWidth)
    const target = Math.max(0, Math.min(pages.length - 1, from + direction))
    track.scrollTo({ left: target * track.clientWidth, behavior: 'instant' })
  }

  function openPage() {
    setEnlarged(true)
    dialogRef.current?.showModal()
  }

  return (
    <div className={styles.preview}>
      <ol
        aria-label="Sample book pages"
        className={styles.pages}
        data-lenis-prevent
        onScroll={({ currentTarget: track }) => {
          const position = Math.round(track.scrollLeft / track.clientWidth)
          setIndex(Math.max(0, Math.min(pages.length - 1, position)))
        }}
        onKeyDown={event => {
          if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          go(event.key === 'ArrowLeft' ? -1 : 1)
        }}
        ref={trackRef}
        role="list"
        tabIndex={0}
      >
        {pages.map(({ folio, alt }) => (
          <li key={folio} className={styles.bookPage}>
            <Image src={imagePath(folio)} alt={alt} width={1600} height={1600} sizes="(max-width: 704px) calc(100vw - 40px), 664px" loading="lazy" />
          </li>
        ))}
      </ol>
      <div className={styles.previewControls}>
        <button type="button" aria-label="Previous page" disabled={index === 0} onClick={() => go(-1)}>←</button>
        <span role="status" aria-atomic="true">Page {index + 1} of {pages.length}</span>
        <button type="button" aria-label="Next page" disabled={index === pages.length - 1} onClick={() => go(1)}>→</button>
        <button type="button" className={styles.enlarge} onClick={openPage}>Enlarge page</button>
      </div>
      <dialog className={styles.zoom} ref={dialogRef} onClose={() => setEnlarged(false)} aria-labelledby="zoom-title">
        <div className={styles.zoomBar}>
          <strong id="zoom-title">Page {index + 1} of {pages.length}</strong>
          <button type="button" onClick={() => dialogRef.current?.close()}>Close</button>
        </div>
        {enlarged && <div key={current.folio} className={styles.zoomSheet} role="region" aria-label="Enlarged page, scroll to explore" data-lenis-prevent tabIndex={0}>
          <Image src={imagePath(current.folio)} alt={current.alt} width={1600} height={1600} unoptimized loading="eager" />
        </div>}
      </dialog>
    </div>
  )
}
