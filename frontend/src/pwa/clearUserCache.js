// Deletes the saved personal data (profile and ride history) from this device.
// Call it when the user logs out, or when an expired token forces a logout,
// so the next account on the same phone cannot see it while offline.
export async function clearUserCache() {
  if (!('caches' in window)) return
  try {
    await caches.delete('user-data')
  } catch (error) {
    console.warn('Could not clear saved user data:', error)
  }
}