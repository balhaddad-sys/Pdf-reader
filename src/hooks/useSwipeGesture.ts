import { useEffect, type RefObject } from 'react'

export function useSwipeGesture(
  ref: RefObject<HTMLElement | null>,
  onSwipe: (direction: 'left' | 'right') => void
) {
  useEffect(() => {
    const element = ref.current
    if (!element) return

    let touchStartX = 0
    let touchStartY = 0
    let touchEndX = 0
    let touchEndY = 0

    const minSwipeDistance = 50
    const maxVerticalDistance = 100

    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.changedTouches[0].screenX
      touchStartY = e.changedTouches[0].screenY
    }

    const handleTouchEnd = (e: TouchEvent) => {
      touchEndX = e.changedTouches[0].screenX
      touchEndY = e.changedTouches[0].screenY

      const horizontalDistance = touchStartX - touchEndX
      const verticalDistance = Math.abs(touchStartY - touchEndY)

      // Only trigger swipe if horizontal movement is significant
      // and vertical movement is minimal (to avoid conflicts with scrolling)
      if (verticalDistance < maxVerticalDistance && Math.abs(horizontalDistance) > minSwipeDistance) {
        if (horizontalDistance > 0) {
          // Swipe left (next page)
          onSwipe('left')
        } else {
          // Swipe right (previous page)
          onSwipe('right')
        }
      }
    }

    element.addEventListener('touchstart', handleTouchStart)
    element.addEventListener('touchend', handleTouchEnd)

    return () => {
      element.removeEventListener('touchstart', handleTouchStart)
      element.removeEventListener('touchend', handleTouchEnd)
    }
  }, [ref, onSwipe])
}
