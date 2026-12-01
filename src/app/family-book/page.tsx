import type { Metadata } from 'next'
import { Playfair_Display } from 'next/font/google'
import { BookPreview, FamilyReel, FragmentLink, MontyReveal } from './family-book-media'
import styles from './family-book.module.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  weight: '400',
  variable: '--book-serif',
  display: 'swap',
})

const title = 'A family history book of your own'
const description = 'Full family history research, a custom e-book and a song written for your family. $444. If you don’t love it, you don’t pay.'
const poster = '/family-book/reel-poster.webp'
const messenger = 'https://m.me/116693988919928'

export const metadata: Metadata = {
  title: { absolute: `${title} | Omnia AI Intelligence` },
  description,
  alternates: { canonical: '/family-book' },
  robots: { index: false, follow: true },
  openGraph: {
    type: 'website',
    url: '/family-book',
    siteName: 'Omnia AI Intelligence',
    title,
    description,
    images: [{ url: poster, width: 760, height: 760, alt: 'The Jukebox and the Porch Light book cover' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [poster] },
}

const chapters = [
  { file: '02-cover.jpg', alt: 'The Jukebox and the Porch Light cover, with a town and its porch lights reflected in the water.' },
  { file: '03-monty.jpg', alt: 'Her name was Monty, a spread pairing her story with a painting of a shop and a jukebox.' },
  { file: '04-elgie.jpg', alt: 'Elgie does not quit, a spread that pairs dollar amounts from the record with a painting of a truck and shop.' },
  { file: '05-shop.jpg', alt: 'A shop with music in it, a spread showing the shop interior and a document recording the business.' },
  { file: '06-seek.jpg', alt: 'An illustrated panoramic spread of the town and its storefronts.' },
  { file: '07-questions.jpg', alt: 'Two pages of questions for the next family dinner and clues still to look for.' },
  { file: '08-back.jpg', alt: 'The back cover shows a lit porch lantern and the words Somebody always left a light on.' },
]

const questions = [
  ['What do you need from me?', 'Start with the names you know and tell me whose story you want to find. Places, dates, old photos or papers help if you have them.'],
  ['How far back can you go?', 'As far as the records go. How far back that takes us depends on what survives and which records I can find.'],
  ['Is it private?', 'You can share details with me in a private Messenger conversation. You can also read our privacy policy below.'],
  ['What if the records are thin?', 'I’ll tell you what I could find and where the trail ends. If you don’t love it, you don’t pay.'],
  ['Will it be ready for the holidays?', 'You’ll have it within a week of sending me your family’s details. If you have a date in mind, tell me when you message.'],
]

const steps = [
  ['Message us', 'Tell me you’d like to start a book.'],
  ['Tell me the names you know', 'Choose one person or the whole family.'],
  ['I research and build', 'I follow the records and put the story together.'],
  ['Get your book and song', 'You get both within a week of sending me your family’s details.'],
]

function StartLink() {
  return (
    <a className={styles.primary} href={messenger}>
      Start your family&apos;s book <span aria-hidden="true">↗</span>
    </a>
  )
}

export default function FamilyBookPage() {
  return (
    <div className={`${styles.page} ${playfair.variable}`} data-family-book>
      <FragmentLink className={styles.skip} href="#family-book-main">Skip to content</FragmentLink>
      <header className={`${styles.wrap} ${styles.masthead}`}>
        <a href="/">Omnia AI Intelligence</a>
      </header>

      <main id="family-book-main" tabIndex={-1}>
        <section className={`${styles.wrap} ${styles.hero}`} aria-labelledby="family-hero-title">
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>A family history book of your own</p>
            <h1 id="family-hero-title">The perfect holiday gift, <em>one the whole family will enjoy.</em></h1>
            <p className={styles.intro}>I trace your family’s story through the records and turn what I find into a book and a song of your own.</p>
            <div className={styles.heroActions}>
              <StartLink />
              {/* TODO: Replace the sample anchor with AVA's share-size PDF when ready. */}
              <FragmentLink className={styles.textLink} href="#sample">See a sample book <span aria-hidden="true">↓</span></FragmentLink>
            </div>
          </div>
          <FamilyReel poster={poster} />
        </section>

        <section className={styles.paper} aria-labelledby="monty-title">
          <div className={`${styles.wrap} ${styles.story}`}>
            <div className={styles.storyCopy}>
              <h2 id="monty-title">Her name <em>was Monty.</em></h2>
              <p>I went looking for my family&apos;s story, and I found people I never knew I had. I dug through old papers, old documents and old newspapers, and I brought our story to life in a book. It&apos;s full of things none of us knew.</p>
              <p>In 1957, <i>The Cash Box</i> printed her husband’s name. The book prints hers.</p>
              <p>Now I want to do it for your family.</p>
            </div>
            <MontyReveal />
          </div>
        </section>

        <section className={`${styles.wrap} ${styles.included}`} aria-labelledby="included-title">
          <div>
            <h2 id="included-title">Here&apos;s what you get</h2>
            <p>It can be about one person, like a grandparent, or the whole family. You choose the direction. I do the work.</p>
          </div>
          <ul className={styles.deliverables}>
            <li>Full family history research as far as it goes</li>
            <li>A fully custom e-book about your family</li>
            <li>A song written for your family</li>
          </ul>
        </section>

        <section id="sample" className={styles.sample} tabIndex={-1} aria-labelledby="sample-title">
          <div className={styles.wrap}>
            <div className={styles.sampleHeader}>
              <h2 id="sample-title">Look inside</h2>
              <p><i>The Jukebox and the Porch Light</i><br />The book I made for my family.</p>
            </div>
            <BookPreview chapters={chapters} />
          </div>
        </section>

        <section className={styles.paper} aria-labelledby="family-price-title">
          <div className={`${styles.wrap} ${styles.offer}`}>
            <h2 id="family-price-title">Most gifts are forgotten by spring. <em>This one gets handed down.</em></h2>
            <div className={styles.offerCopy}>
              <p>The research, the book and the song:</p>
              <p className={styles.price}>$444</p>
              <p className={styles.guarantee}>And if you don&apos;t love it, you don&apos;t pay.</p>
              <p>You&apos;ll have it within a week of sending me your family&apos;s details.</p>
            </div>
            <div className={styles.options}>
              <h3>Additional options</h3>
              <p>A printed hardcover book, or a short video of your family&apos;s story. These aren&apos;t included. If you&apos;re interested, just ask.</p>
            </div>
          </div>
        </section>

        <section className={`${styles.wrap} ${styles.process}`} aria-labelledby="family-process-title">
          <h2 id="family-process-title">How it works</h2>
          <ol className={styles.steps}>
            {steps.map(([step, detail]) => (
              <li key={step}><h3>{step}</h3><p>{detail}</p></li>
            ))}
          </ol>
        </section>

        <section className={`${styles.wrap} ${styles.faq}`} aria-labelledby="family-faq-title">
          <h2 id="family-faq-title">Questions</h2>
          <div>
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`${styles.wrap} ${styles.closing}`} aria-labelledby="family-closing-title">
          <h2 id="family-closing-title">What&apos;s your <em>family&apos;s story?</em></h2>
          <StartLink />
        </section>
      </main>

      <footer className={`${styles.wrap} ${styles.footer}`}>
        <a href="/">Omnia AI Intelligence</a>
        <div><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div>
      </footer>
    </div>
  )
}
