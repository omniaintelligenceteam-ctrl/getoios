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
const description = 'We research your family history and turn it into a custom e-book and a song for $444. If you don’t love it, you don’t pay.'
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

const samplePages = [
  { folio: 1, alt: 'The Jukebox and the Porch Light. Cover of the Whitaker and Lane family book.' },
  { folio: 6, alt: 'Painting of a boy fishing and a girl reading on opposite sides of a Kentucky river.' },
  { folio: 7, alt: 'Two kids, one state. The 1950 census places Bobby in Paducah and Irene in Ashland, about 340 miles apart.' },
  { folio: 19, alt: 'Dot staples a check and a note together at the counter in this painting.' },
  { folio: 20, alt: 'A courtroom painting shows light passing through matching staple holes in the two papers.' },
  { folio: 21, alt: 'Two little holes. A quotation from the 1949 Kentucky court opinion explains how the staple holes supported Dot’s testimony.' },
  { folio: 24, alt: 'Arlie does not quit. The book compares his later claim for $26,000 with the court award of $459.43.' },
  { folio: 32, alt: 'Part Two, The Porch Light. Evening settles over the hills where the Lane side of the story begins.' },
  { folio: 33, alt: 'A rocking chair and a quilt on the porch of a lamplit house.' },
  { folio: 34, alt: 'A boy watches a train cross the Nebraska prairie at sunrise.' },
  { folio: 35, alt: 'The boy from Nebraska. Census evidence puts Arthur’s birthplace in Nebraska. How he reached Kentucky is still an open question.' },
  { folio: 36, alt: 'Olive Hill, 1933. Irene is born in the hills of Carter County during the Depression.' },
  { folio: 37, alt: 'A child on the porch looks in at her mother and the new baby.' },
  { folio: 38, alt: 'Five children and their parents share supper by the light of a hanging lamp.' },
  { folio: 40, alt: 'Forty and forty-eight. Census entries record Arthur’s forty hours at the mill and Velma’s forty-eight as a nurse’s aide.' },
  { folio: 41, alt: 'An imagined morning in Ashland as a mill worker and a nurse set out for their shifts.' },
  { folio: 62, alt: 'The extended family shares a meal under trees strung with lights.' },
  { folio: 65, alt: 'Two empty rocking chairs on the porch. The lamp is still lit.' },
  { folio: 79, alt: 'Now you. A blank keepsake page invites the reader to write down a nickname, a relative and a story to save.' },
  { folio: 80, alt: 'Back cover. A moth circles the porch lamp beside the words “Somebody always left a light on.”' },
]

const questions = [
  ['What details do you need to get started?', 'Start with the names you know and tell us whose story you want to find. Places, dates, old photos or papers help if you have them.'],
  ['How far back can you go?', 'As far as the records go. How far back that takes us depends on what survives and which records we can find.'],
  ['Is it private?', 'You can share details with us in a private Messenger conversation. You can also read our privacy policy below.'],
  ['What if the records are thin?', 'We’ll tell you what we found and where the trail ends. If you don’t love it, you don’t pay.'],
  ['Will it be ready for the holidays?', 'You’ll have it within a week of sending us your family’s details. If you have a date in mind, tell us when you message.'],
]

const steps = [
  ['Message us', 'Tell us you’d like to start a book.'],
  ['Tell us the names you know', 'Choose one person or the whole family.'],
  ['We research and build', 'We follow the records and put the story together.'],
  ['Get your book and song', 'You get both within a week of sending us your family’s details.'],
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
            <p className={styles.intro}>We trace your family’s story through the records and turn what we find into a book and a song of your own.</p>
            <div className={styles.heroActions}>
              <StartLink />
              <FragmentLink className={styles.textLink} href="#sample">See a sample book <span aria-hidden="true">↓</span></FragmentLink>
            </div>
          </div>
          <FamilyReel poster={poster} />
        </section>

        <section className={styles.paper} aria-labelledby="monty-title">
          <div className={`${styles.wrap} ${styles.story}`}>
            <div className={styles.storyCopy}>
              <h2 id="monty-title">Her name <em>was Monty.</em></h2>
              <p>Wes went looking for his family’s story. In old papers and newspapers, he found relatives he’d never heard of and stories his family had never been told.</p>
              <p>In 1957, <i>The Cash Box</i> printed her husband’s name. In the book we made for Wes, we printed hers.</p>
              <p>We can do the same for your family.</p>
            </div>
            <MontyReveal />
          </div>
        </section>

        <section className={`${styles.wrap} ${styles.included}`} aria-labelledby="included-title">
          <div>
            <h2 id="included-title">Here&apos;s what you get</h2>
            <p>It can be about one person, like a grandparent, or the whole family. You choose the direction. We do the work.</p>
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
              <p><i>The Jukebox and the Porch Light</i><br />We made this book about Wes’s family. In this sample, we’ve changed the names.</p>
            </div>
            <BookPreview pages={samplePages} />
          </div>
        </section>

        <section className={styles.paper} aria-labelledby="family-price-title">
          <div className={`${styles.wrap} ${styles.offer}`}>
            <h2 id="family-price-title">Most gifts are forgotten by spring. <em>This one gets handed down.</em></h2>
            <div className={styles.offerCopy}>
              <p>The research, the book and the song:</p>
              <p className={styles.price}>$444</p>
              <p className={styles.guarantee}>And if you don&apos;t love it, you don&apos;t pay.</p>
              <p>You&apos;ll have it within a week of sending us your family&apos;s details.</p>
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
