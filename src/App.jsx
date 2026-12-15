import { useEffect, useRef, useState } from 'react'
import avatarImg from './assets/avatar.webp'
import './App.css'

function ButterflyMark() {
  return (
    <svg className="butterfly-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M22 22C15 9 5 10 7 20c1 6 8 8 14 7-9 0-13 9-7 12 5 3 10-5 10-12" fill="#ef713d" stroke="#67408f" strokeWidth="2.5" />
      <path d="M26 22c7-13 17-12 15-2-1 6-8 8-14 7 9 0 13 9 7 12-5 3-10-5-10-12" fill="#ef713d" stroke="#67408f" strokeWidth="2.5" />
      <path d="M24 18v17M20 14l4 4 4-4" stroke="#67408f" strokeLinecap="round" strokeWidth="2.5" />
      <circle cx="13" cy="20" r="2" fill="#f2bc48" />
      <circle cx="35" cy="20" r="2" fill="#f2bc48" />
    </svg>
  )
}

function BotanicalSprig({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 160 240"
      fill="none"
      aria-hidden="true"
    >
      <path d="M75 230C73 175 91 127 129 78 145 58 151 38 151 12" />
      <path d="M89 151c-29-2-49-16-56-43 27-1 48 13 56 43Z" />
      <path d="M105 121c-2-28 10-49 35-61 7 26-5 48-35 61Z" />
      <path d="M69 188c-26-5-43-21-46-48 27 3 44 19 46 48Z" />
      <path d="M124 87c-1-24 10-41 31-50 5 23-5 40-31 50Z" />
      <path d="M79 169c5-13 12-25 21-36M63 164c-8-7-16-12-25-15M112 108c6-9 13-16 21-22" />
    </svg>
  )
}

function App() {
  const [attendance, setAttendance] = useState('yes')
  const [prediction, setPrediction] = useState('')
  const [status, setStatus] = useState('idle')
  const [isAudioMuted, setIsAudioMuted] = useState(false)
  const [audioMessage, setAudioMessage] = useState('')
  const backgroundAudioRef = useRef(null)

  useEffect(() => {
    const audio = backgroundAudioRef.current
    if (!audio) return

    audio.play().catch((error) => {
      if (error.name === 'NotAllowedError') {
        audio.muted = true
        setIsAudioMuted(true)
        audio.play().then(
          () => setAudioMessage('Tap the speaker to unmute the music.'),
          () => setAudioMessage('Tap the speaker to start the music.'),
        )
        return
      }

      setAudioMessage('Background music could not be played.')
    })
  }, [])

  function toggleBackgroundAudio() {
    const audio = backgroundAudioRef.current
    if (!audio) return

    const nextMuted = !audio.muted
    audio.muted = nextMuted
    setIsAudioMuted(nextMuted)
    setAudioMessage('')

    if (!nextMuted) {
      audio.play().catch(() => {
        audio.muted = true
        setIsAudioMuted(true)
        setAudioMessage('Tap the speaker to start the music.')
      })
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    setStatus('sending')

    const formData = new FormData(form)
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      attendance,
      prediction,
      guests: attendance === 'yes' ? formData.get('guests') : '0',
      note: formData.get('note'),
      website: formData.get('website'),
    }

    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'We could not save your reply. Please try again.')
      }

      setStatus('success')
      form.reset()
      setAttendance('yes')
      setPrediction('')
    } catch (error) {
      setStatus(error.message || 'We could not reach the RSVP service. Please try again.')
    }
  }

  return (
    <main>
      <audio
        ref={backgroundAudioRef}
        className="background-audio"
        src="/music/gentle-baby-shower.wav"
        autoPlay
        loop
        preload="auto"
        aria-label="Calming original baby-shower instrumental"
      />
      <div className="background-audio-control">
        <button
          className="background-audio-toggle"
          type="button"
          onClick={toggleBackgroundAudio}
          aria-label={isAudioMuted ? 'Unmute background music' : 'Mute background music'}
          aria-pressed={!isAudioMuted}
          title={isAudioMuted ? 'Unmute background music' : 'Mute background music'}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
            {isAudioMuted ? (
              <path d="m17 9 5 6m0-6-5 6" />
            ) : (
              <>
                <path d="M16 9a5 5 0 0 1 0 6" />
                <path d="M18.5 6.5a9 9 0 0 1 0 11" />
              </>
            )}
          </svg>
        </button>
        {audioMessage && <span className="background-audio-status" role="status">{audioMessage}</span>}
      </div>
      <section className="cover" id="home" aria-labelledby="cover-title">
        <a className="back-button" href="#home" aria-label="Back to the top">
          <span aria-hidden="true">←</span> Back
        </a>
        <div className="cover-content">
          <p className="cover-mantra">|| SHREE GANESHAY NAMAH ||</p>
          <img
            className="cover-avatar"
            src={avatarImg}
            alt="A joyful illustration of baby Lord Ganesha"
          />
          <h1 className="cover-title" id="cover-title">
            <ButterflyMark />
            <span>Baby Shower</span>
            <ButterflyMark />
          </h1>
          <p className="cover-subtitle">
            A Joyous Celebration of New Beginnings &amp;<br className="desktop-break" /> Auspicious Blessings
          </p>
          <a className="open-invitation-button" href="#rsvp">
            Open Invitation
          </a>
        </div>
      </section>

      <nav className="topbar" aria-label="Main navigation">
        <a className="wordmark" href="#home" aria-label="A little gathering home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          a little gathering
        </a>
        <a className="nav-link" href="#rsvp">Kindly reply <span aria-hidden="true">↗</span></a>
      </nav>

      <section className="invitation" id="invitation-details" aria-labelledby="invitation-title">
        <div className="invitation-frame">
          <div className="invitation-copy">
            <p className="eyebrow"><span /> A joyful little celebration <span /></p>
            <h1 id="invitation-title">
              A little
              <span className="headline-script">one is on the way</span>
            </h1>
            <p className="intro">
              Please join us as we celebrate the sweetest new beginning.
              We would love to share this special day with you.
            </p>
            <a className="primary-link" href="#rsvp">Save your seat <span aria-hidden="true">↓</span></a>
          </div>

          <div className="art-panel" aria-label="Original botanical illustration">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <span className="art-sun" />
            <BotanicalSprig className="sprig sprig-left" />
            <BotanicalSprig className="sprig sprig-right" />
            <div className="art-center">
              <span className="art-center-top">A BABY SHOWER FOR</span>
              <span className="art-names">Your names here</span>
              <span className="art-center-bottom">WITH LOVE, ALWAYS</span>
            </div>
            <span className="art-caption">a new chapter</span>
          </div>

          <div className="invitation-footer">
            <span>THE DATE <strong>Date to be announced</strong></span>
            <span className="footer-divider" aria-hidden="true" />
            <span>THE PLACE <strong>Location to be announced</strong></span>
            <span className="footer-flower" aria-hidden="true">✳</span>
          </div>
        </div>
      </section>

      <section className="details-section" aria-labelledby="details-title">
        <div className="details-heading">
          <p className="eyebrow">The lovely details</p>
          <h2 id="details-title">A day made for <em>togetherness.</em></h2>
        </div>
        <div className="details-grid">
          <article className="detail-card">
            <span className="detail-number">01</span>
            <span className="detail-icon" aria-hidden="true">◷</span>
            <h3>When</h3>
            <p>Date to be announced</p>
            <p className="detail-note">Time to be announced</p>
          </article>
          <article className="detail-card">
            <span className="detail-number">02</span>
            <span className="detail-icon" aria-hidden="true">⌖</span>
            <h3>Where</h3>
            <p>Venue to be announced</p>
            <p className="detail-note">Address details coming soon</p>
          </article>
          <article className="detail-card">
            <span className="detail-number">03</span>
            <span className="detail-icon" aria-hidden="true">♡</span>
            <h3>What to expect</h3>
            <p>Good company, sweet treats</p>
            <p className="detail-note">And a little bit of baby magic</p>
          </article>
        </div>
      </section>

      <section className="rsvp-section" id="rsvp" aria-labelledby="rsvp-title">
        <div className="rsvp-aside">
          <p className="eyebrow">Before we gather</p>
          <h2 id="rsvp-title">Will you<br />be <em>there?</em></h2>
          <p>Let us know by the date to be announced. We can’t wait to celebrate with you.</p>
          <BotanicalSprig className="rsvp-sprig" />
        </div>
        <form className="rsvp-form" onSubmit={handleSubmit}>
          <div className="form-heading">
            <span>RSVP</span>
            <p>Kindly reply for each person in your party.</p>
          </div>
          <fieldset className="prediction-fieldset">
            <legend>Boy or Girl?</legend>
            <p className="prediction-game-title">Baby Gender Prediction Game</p>
            <p className="prediction-description">
              What do you think Aditya &amp; Diya are having? Cast your prediction below:
            </p>
            <div className="prediction-options">
              <label className={prediction === 'boy' ? 'prediction-option selected' : 'prediction-option'}>
                <input
                  type="radio"
                  name="prediction"
                  value="boy"
                  checked={prediction === 'boy'}
                  onChange={() => setPrediction('boy')}
                />
                <span>Boy</span>
              </label>
              <label className={prediction === 'girl' ? 'prediction-option selected' : 'prediction-option'}>
                <input
                  type="radio"
                  name="prediction"
                  value="girl"
                  checked={prediction === 'girl'}
                  onChange={() => setPrediction('girl')}
                />
                <span>Girl</span>
              </label>
            </div>
            <p className="prediction-optional">Joining the game is optional.</p>
          </fieldset>
          <div className="form-row">
            <label>
              Your name <span aria-hidden="true">*</span>
              <input name="name" autoComplete="name" required maxLength="100" placeholder="First and last name" />
            </label>
            <label>
              Email address <span aria-hidden="true">*</span>
              <input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="you@example.com" />
            </label>
          </div>
          <fieldset className="attendance-fieldset">
            <legend>Will you be joining us? <span aria-hidden="true">*</span></legend>
            <div className="attendance-options">
              <label className={attendance === 'yes' ? 'attendance-option selected' : 'attendance-option'}>
                <input
                  type="radio"
                  name="attendance"
                  value="yes"
                  checked={attendance === 'yes'}
                  onChange={() => setAttendance('yes')}
                />
                <span>Joyfully accepts</span>
              </label>
              <label className={attendance === 'no' ? 'attendance-option selected' : 'attendance-option'}>
                <input
                  type="radio"
                  name="attendance"
                  value="no"
                  checked={attendance === 'no'}
                  onChange={() => setAttendance('no')}
                />
                <span>Sadly declines</span>
              </label>
            </div>
          </fieldset>
          {attendance === 'yes' && (
            <label className="guest-label">
              Number of guests, including you
              <select name="guests" defaultValue="1">
                {[1, 2, 3, 4, 5, 6].map((number) => (
                  <option value={number} key={number}>{number}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            A note for the hosts <span className="optional">(optional)</span>
            <textarea name="note" rows="3" maxLength="500" placeholder="Dietary needs, a little message, or anything we should know…" />
          </label>
          <label className="honeypot" aria-hidden="true">
            Leave this field empty
            <input name="website" tabIndex="-1" autoComplete="off" />
          </label>
          <button className="submit-button" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending your reply…' : 'Send my RSVP'}
            <span aria-hidden="true">↗</span>
          </button>
          <p className="form-status" role="status" aria-live="polite">
            {status === 'success' && 'Thank you! Your reply has been received.'}
            {status !== 'idle' && status !== 'success' && status !== 'sending' && status}
          </p>
        </form>
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="#home"><span className="wordmark-mark" aria-hidden="true">✳</span>a little gathering</a>
        <p>Made with love for a very little someone.</p>
        <a href="#home">Back to the top ↑</a>
      </footer>
    </main>
  )
}

export default App
