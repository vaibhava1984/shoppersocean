"use client"

import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { OptimizedImage } from "@/components/OptimizedImage"
import LazyPaymentButton from "@/components/LazyPaymentButton"

export default function BookCard({ book, loggedinUserId, categoryDescription = false }: {
    book: any,
    loggedinUserId?: string,
    categoryDescription?: boolean
}) {
    const cardRef = useRef<HTMLDivElement>(null)
    const [isInView, setIsInView] = useState(false)
    const [hasFullyAppeared, setHasFullyAppeared] = useState(false)
    const [hasAnimatedOnce, setHasAnimatedOnce] = useState(false)

    useEffect(() => {
        const element = cardRef.current
        if (!element) return

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    if (!hasAnimatedOnce) {
                        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
                        setHasFullyAppeared(reducedMotion)
                        setHasAnimatedOnce(true)
                    }
                    setIsInView(true)
                } else {
                    setIsInView(false)
                }
            },
            {
                threshold: 0.6,
            }
        )

        observer.observe(element)
        return () => observer.disconnect()
    }, [hasAnimatedOnce])

    const handleBookLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, bookId: string) => {
        // Desktop book clicks open the dedicated detail page and request the reader there.
        // Keep mobile navigation unchanged.
        const isDesktop = window.matchMedia("(min-width: 768px)").matches && window.screen.width >= 768
        if (!isDesktop) return
        event.preventDefault()
        window.location.assign(`/book/${encodeURIComponent(bookId)}?read=1`)
    }

    const descriptionClassName = categoryDescription
        ? "mt-2 text-lg leading-relaxed"
        : "mt-2 text-base leading-relaxed"
    const readMoreClassName = categoryDescription
        ? "text-blue-500 hover:underline ml-1 text-lg"
        : "text-blue-500 hover:underline ml-1 text-base"

    return (
        <>
            <style>{`
                @keyframes bookCardSlowZoomIn {
                    0% {
                        opacity: 0.35;
                        transform: scale(0.72);
                    }
                    100% {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                .book-card-zoom-in {
                    animation: bookCardSlowZoomIn 4s ease-out forwards;
                    transform-origin: center center;
                }

                @media (prefers-reduced-motion: reduce) {
                    .book-card-zoom-in {
                        animation: none;
                        opacity: 1;
                        transform: scale(1);
                    }
                }
            `}</style>

            <div
                ref={cardRef}
                className={hasAnimatedOnce ? "book-card-zoom-in" : isInView ? "book-card-zoom-in" : "opacity-0 scale-[0.72]"}
                onAnimationEnd={(event) => {
                    if (event.animationName === "bookCardSlowZoomIn") {
                        setHasFullyAppeared(true)
                        setHasAnimatedOnce(true)
                    }
                }}
            >
                <Card className="overflow-hidden transition-shadow hover:shadow-lg">
                    <CardContent className="p-0 h-full flex flex-col">
                        <Link
                            href={`/book/${book.id}`}
                            className="relative block cursor-pointer"
                            aria-label={`View details for ${book.title}`}
                            onClick={(event) => handleBookLinkClick(event, book.id)}
                        >
                            <OptimizedImage
                                src={book.coverImage}
                                alt={book.title}
                                width={640}
                                height={420}
                                className="w-full h-44 sm:h-64 object-contain"
                                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                                quality={65}
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                                Click to view book details
                            </div>
                        </Link>
                        <div className="p-2 sm:p-6 flex-grow flex flex-col justify-between">
                            <div>
                                <h3 className="text-sm sm:text-xl font-semibold mb-2 text-slate-800 leading-snug">
                                    <Link href={`/book/${book.id}`} onClick={(event) => handleBookLinkClick(event, book.id)}>{book.title}</Link>
                                </h3>
                                <div className={descriptionClassName}>
                                    {book.description.length > 100 ? (
                                        <>
                                            {book.description.slice(0, 100)}...
                                            <Link
                                                href={`/book/${book.id}`}
                                                onClick={(event) => handleBookLinkClick(event, book.id)}
                                                className={readMoreClassName}
                                            >
                                                Read More
                                            </Link>
                                        </>
                                    ) : (
                                        book.description
                                    )}
                                </div>
                            </div>
                            <div
                                className={`mt-2 transition-opacity duration-300 ${
                                    hasFullyAppeared ? "opacity-100" : "opacity-0 pointer-events-none"
                                }`}
                                aria-hidden={!hasFullyAppeared}
                            >
                                {book?.id && (
                                    <LazyPaymentButton
                                        amount={book.price}
                                        notes={{ product_name: "Test Product" }}
                                        userId={loggedinUserId}
                                        productId={book.id}
                                        productTitle={book.title}
                                    />
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    )
}
