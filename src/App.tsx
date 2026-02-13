import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const carouselImages = import.meta.glob('./assets/gallery/*.{jpg,jpeg,png,webp,gif,avif}', {
  eager: true,
  import: 'default',
}) as Record<string, string>

const fallbackImages = [
  'https://images.unsplash.com/photo-1520854221050-0f4caff449fb?auto=format&fit=crop&w=720&q=80',
  'https://images.unsplash.com/photo-1511288592261-1e9b67233cc7?auto=format&fit=crop&w=720&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=720&q=80',
]

function App() {
  const photos = useMemo(() => {
    const sources = Object.values(carouselImages)
    return sources.length > 0 ? sources : fallbackImages
  }, [])

  const [hasStarted, setHasStarted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [hasCompletedCycle, setHasCompletedCycle] = useState(false)
  const [showLetterButton, setShowLetterButton] = useState(false)
  const [showEnvelope, setShowEnvelope] = useState(false)
  const [envelopeOpening, setEnvelopeOpening] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [showEnvelopes, setShowEnvelopes] = useState(false)
  const [isMusicPlaying, setIsMusicPlaying] = useState(false)
  const [imagesLoaded, setImagesLoaded] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Preload all images before starting carousel
  useEffect(() => {
    if (photos.length === 0) return

    let loadedCount = 0
    const imagePromises = photos.map((src) => {
      return new Promise<void>((resolve) => {
        const img = new Image()
        img.onload = () => {
          loadedCount++
          resolve()
        }
        img.onerror = () => {
          loadedCount++
          resolve() // Continue even if image fails
        }
        img.src = src
      })
    })

    Promise.all(imagePromises).then(() => {
      setImagesLoaded(true)
    })
  }, [photos])

  useEffect(() => {
    if (!isLoading) {
      return
    }

    const id = window.setTimeout(() => {
      setIsLoading(false)
      setHasStarted(true)
    }, 4000)

    return () => window.clearTimeout(id)
  }, [isLoading])

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio('/music/background.mp3')
      audioRef.current.loop = true
      audioRef.current.volume = 0.3
      
      // Try to autoplay on mount
      audioRef.current.play().then(() => {
        setIsMusicPlaying(true)
      }).catch((error) => {
        console.log('Auto-play prevented on load:', error)
        // Will try again when user interacts (clicks "Bắt đầu" button)
      })
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
      }
    }
  }, [])

  // Ensure music plays after user interaction
  useEffect(() => {
    if (hasStarted && audioRef.current && !isMusicPlaying) {
      audioRef.current.play().then(() => {
        setIsMusicPlaying(true)
      }).catch((error) => {
        console.log('Auto-play prevented:', error)
      })
    }
  }, [hasStarted, isMusicPlaying])

  useEffect(() => {
    if (photos.length < 2 || !hasStarted || !imagesLoaded) {
      return
    }

    const id = window.setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % photos.length
        if (next === 0 && !hasCompletedCycle) {
          setHasCompletedCycle(true)
          setTimeout(() => setShowLetterButton(true), 1000)
        }
        return next
      })
    }, 4500)

    return () => window.clearInterval(id)
  }, [photos.length, hasStarted, hasCompletedCycle, imagesLoaded])

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + photos.length) % photos.length)
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % photos.length)
  }

  const handleOpenLetter = () => {
    setShowEnvelopes(true)
    setTimeout(() => {
      setShowEnvelopes(false)
      setShowEnvelope(true)
    }, 2500)
  }

  const handleEnvelopeClick = () => {
    setEnvelopeOpening(true)
    setTimeout(() => {
      setShowEnvelope(false)
      setShowModal(true)
      setEnvelopeOpening(false)
    }, 4800)
  }

  const handleCloseLetter = () => {
    setShowModal(false)
  }

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.pause()
        setIsMusicPlaying(false)
      } else {
        audioRef.current.play().then(() => {
          setIsMusicPlaying(true)
        }).catch((error) => {
          console.log('Play error:', error)
        })
      }
    }
  }

  const sliderPosition = photos.length > 0 ? ((currentIndex + 0.5) * (100 / photos.length)) : 50

  if (!hasStarted && !isLoading) {
    return (
      <div className="landing">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8 col-lg-6">
              <div className="landing__content">
                <h1 className="landing__title">My Love 💕</h1>
                <p className="landing__subtitle">Khoảnh khắc ngọt ngào của chúng mình</p>
                <button className="landing__button" onClick={() => setIsLoading(true)}>
                  Bắt đầu ❤️
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="loading">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8 col-lg-6">
              <div className="loading__content">
                <div className="loading__icons">
                  <div className="loading__heart loading__heart--left">❤️</div>
                  <div className="loading__heart loading__heart--right">💕</div>
                </div>
                <div className="loading__bar">
                  <div className="loading__progress" />
                </div>
                <p className="loading__text">LOADING LOVE . . .</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      {/* Music control button */}
      <button className="music-button" onClick={toggleMusic}>
        {isMusicPlaying ? '🔊' : '🔇'}
      </button>

      {showEnvelopes && (
        <div className="envelopes-container">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="envelope-fall"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 0.8}s`,
                animationDuration: `${2 + Math.random() * 1}s`,
              }}
            >
              💌
            </div>
          ))}
        </div>
      )}

      {showEnvelope && (
        <div className="envelope-screen" onClick={handleEnvelopeClick}>
          <div className={`envelope-3d ${envelopeOpening ? 'opening' : ''}`}>
            <div className="envelope-3d__back"></div>
            <div className="envelope-3d__left"></div>
            <div className="envelope-3d__right"></div>
            <div className="envelope-3d__body"></div>
            <div className="envelope-3d__flap"></div>
            <div className="envelope-3d__seal">❤️</div>
            
            {/* Folded paper with 2 sections (folded in half) */}
            <div className="paper-folded">
              <div className="paper-folded__section paper-folded__section--top">
                <div className="paper-content"></div>
              </div>
              <div className="paper-folded__section paper-folded__section--bottom">
                <div className="paper-content"></div>
              </div>
            </div>
          </div>
          <p className="envelope-hint">Nhấn vào để mở thư</p>
        </div>
      )}

      {showModal && (
        <div className="letter-modal-overlay" onClick={handleCloseLetter}>
          <div className="letter-modal" onClick={(e) => e.stopPropagation()}>
            <button className="letter-modal__close" onClick={handleCloseLetter}>
              ✕
            </button>
            <div className="letter-modal__content">
              <div className="letter-modal__decorations">
                <div className="letter-corner-heart letter-corner-heart--tl">❤️</div>
                <div className="letter-corner-heart letter-corner-heart--tr">❤️</div>
              </div>
              
              <div className="letter-modal__header">
                <h2>Gửi Anh yêu!</h2>
              </div>
              
              <div className="letter-modal__body">
                <p className="letter-modal__text">
                  Tadaaaaa... Em luôn cảm thấy vui về tất cả những điều anh làm vì em biết anh đã rất nỗ lực. 
                  Em sẽ luôn ở đây bên cạnh và lắng nghe anh. Mong anh luôn tích cực và đón nhận những điều tốt đẹp 
                  sẽ đến với anh. Em không giỏi trong việc chọn quà lắm, nhưng hi vọng anh sẽ thích món quà và 
                  lúc nào cũng nhớ về em hehe.
                </p>
                <p className="letter-modal__signature">
                  Happy Valentine!<br />
                  Yêu anh  ♡
                </p>
              </div>
              
              <div className="letter-modal__illustration">
                <div className="letter-balloon">
                  <div className="letter-balloon__heart">❤️</div>
                  <div className="letter-balloon__string"></div>
                  <div className="letter-balloon__gift">🎁</div>
                </div>
                
                <div className="letter-hearts">
                  <span className="letter-heart letter-heart--1">♡</span>
                  <span className="letter-heart letter-heart--2">♡</span>
                  <span className="letter-heart letter-heart--3">♡</span>
                </div>
              </div>
              
              <div className="letter-modal__bears">
                <div className="letter-bear letter-bear--left">🐻</div>
                <div className="letter-bear letter-bear--right">🐻</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        {showLetterButton && (
          <div className="row justify-content-center mb-4">
            <div className="col-auto">
              <button className="letter-button" onClick={handleOpenLetter}>
                💌 Nhận Thư
              </button>
            </div>
          </div>
        )}

        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-8 col-xl-6">
            <div className="card mx-auto">
              <header className="card__header">My Love</header>
              <div className="card__gallery">
                {photos.length > 1 ? (
                  <button className="card__nav" onClick={handlePrev} aria-label="Previous photo">
                    &lt;
                  </button>
                ) : (
                  <span className="card__nav card__nav--placeholder" aria-hidden="true">
                    &lt;
                  </span>
                )}
                <figure className="card__photo">
                  {photos.map((photo, idx) => (
                    <img
                      key={photo}
                      src={photo}
                      alt={`Gallery photo ${idx + 1}`}
                      className={idx === currentIndex ? 'active' : ''}
                      style={{
                        position: idx === currentIndex ? 'relative' : 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        opacity: idx === currentIndex ? 1 : 0,
                        transition: 'opacity 0.5s ease-in-out',
                        pointerEvents: idx === currentIndex ? 'auto' : 'none'
                      }}
                    />
                  ))}
                </figure>
                {photos.length > 1 ? (
                  <button className="card__nav" onClick={handleNext} aria-label="Next photo">
                    &gt;
                  </button>
                ) : (
                  <span className="card__nav card__nav--placeholder" aria-hidden="true">
                    &gt;
                  </span>
                )}
              </div>
              <div className="card__name">Nguyễn Thiên Linh ❤️</div>
              <div className="card__slider">
                <div
                  className="card__slider-thumb"
                  style={{ left: `${sliderPosition}%` }}
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="row justify-content-center mt-4 mt-md-5">
          <div className="col-12 col-md-10 col-lg-8">
            <section className="van mx-auto">
              <div className="van__body">
                <div className="van__mirror van__mirror--left" />
                <div className="van__light van__light--left" />
                <div className="van__light van__light--right" />
                <div className="van__window" />
                <div className="van__window" />
                <div className="van__window" />
                <div className="van__door" />
                <div className="van__door" />
                <div className="van__wheel" />
                <div className="van__wheel" />
              </div>
              <div className="van__hearts">
                <span />
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App

