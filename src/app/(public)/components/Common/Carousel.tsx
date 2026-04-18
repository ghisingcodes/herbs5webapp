'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'

const carouselImages = [
  "/hellio.jpg",
  "/rithuleaf.jpg",
  "/chamomile.jpg"
]

export default function Carousel() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) =>
        prev === carouselImages.length - 1 ? 0 : prev + 1
      )
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="w-screen relative left-1/2 right-1/2 -mx-[50vw] mb-8">
      <div className="relative w-full h-[55vh] min-h-[260px] max-h-[500px] overflow-hidden">

        {carouselImages.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentImageIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <Image
              src={image}
              alt={`Carousel image ${index + 1}`}
              fill
              className={`object-cover transition-transform duration-[10000ms] ${
                index === currentImageIndex ? 'scale-105' : 'scale-100'
              }`}
              priority={index === 0}
            />

            {/* Stronger Dark Overlay */}
            <div className="absolute inset-0 bg-black/55" />

            {/* Gradient for depth */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          </div>
        ))}

        {/* Centered Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-6 z-20">
          
          <p className="text-xs sm:text-sm uppercase tracking-[0.3em] text-white/70 mb-2">
            Herb Five Daily
          </p>

          <h3 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight drop-shadow-xl">
            농장에 있는 실제 사진
          </h3>

          <p className="mt-3 text-sm sm:text-base md:text-lg text-white/85 max-w-2xl leading-relaxed">
            저희는 농장에서 직접 촬영한 사진만 사용합니다.
          </p>
        </div>

        {/* Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-20">
          {carouselImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentImageIndex
                  ? 'bg-white scale-110'
                  : 'bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}