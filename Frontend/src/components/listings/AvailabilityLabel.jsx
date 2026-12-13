export default function AvailabilityLabel({ available }) {
  let text

  if (available === 0) {
    text = "Currently unavailable"
  } else if (available === 1) {
    text = "1 place available"
  } else if (available > 1) {
    text = `${available} places available`
  } else {
    return null
  }

  return <p><strong>{text}</strong></p>
}
