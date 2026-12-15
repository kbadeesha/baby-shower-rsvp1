import { Buffer } from 'node:buffer'
import { createSign } from 'node:crypto'
import process from 'node:process'

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets'

function base64Url(value) {
  return Buffer.from(value)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

function makeAssertion(email, privateKey) {
  const issuedAt = Math.floor(Date.now() / 1000)
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = base64Url(
    JSON.stringify({
      iss: email,
      scope: SHEETS_SCOPE,
      aud: TOKEN_URL,
      iat: issuedAt,
      exp: issuedAt + 3600,
    }),
  )
  const unsignedToken = `${header}.${claims}`
  const signer = createSign('RSA-SHA256')
  signer.update(unsignedToken)
  signer.end()

  return `${unsignedToken}.${base64Url(signer.sign(privateKey))}`
}

function readField(body, field) {
  const value = body[field]
  return typeof value === 'string' ? value.trim() : null
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  const body = req.body
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'Please submit a valid RSVP.' })
  }

  const website = readField(body, 'website')
  if (website === null || website) {
    return res.status(400).json({ error: 'Please submit a valid RSVP.' })
  }

  const name = readField(body, 'name')
  const email = readField(body, 'email')
  const attendance = readField(body, 'attendance')
  const prediction = readField(body, 'prediction')
  const note = readField(body, 'note')
  const guestValue = readField(body, 'guests')
  const guests = Number(guestValue)

  if (!name || name.length > 100) {
    return res.status(400).json({ error: 'Please enter your name (up to 100 characters).' })
  }

  if (email === null || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' })
  }

  if (attendance === null) {
    return res.status(400).json({ error: 'Please choose whether you can attend.' })
  }

  if (prediction === null || !['', 'boy', 'girl'].includes(prediction)) {
    return res.status(400).json({ error: 'Please choose a valid baby prediction.' })
  }

  if (note === null || note.length > 500) {
    return res.status(400).json({ error: 'Please keep your note to 500 characters or fewer.' })
  }

  if (guestValue === null || guestValue.length > 2) {
    return res.status(400).json({ error: 'Please choose a valid guest count.' })
  }

  if (attendance !== 'yes' && attendance !== 'no') {
    return res.status(400).json({ error: 'Please choose whether you can attend.' })
  }

  if (attendance === 'yes' && (!Number.isInteger(guests) || guests < 1 || guests > 6)) {
    return res.status(400).json({ error: 'Please choose between 1 and 6 guests.' })
  }

  const { GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY } =
    process.env

  if (!GOOGLE_SHEET_ID || !GOOGLE_SERVICE_ACCOUNT_EMAIL || !GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY) {
    console.error('Google Sheets environment variables are not configured.')
    return res.status(500).json({ error: 'RSVPs are not available right now. Please try again later.' })
  }

  try {
    const privateKey = GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY.replace(/\\n/g, '\n')
    const assertion = makeAssertion(GOOGLE_SERVICE_ACCOUNT_EMAIL, privateKey)
    const tokenResponse = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }),
    })
    const tokenResult = await tokenResponse.json()

    if (!tokenResponse.ok || typeof tokenResult.access_token !== 'string') {
      console.error('Google OAuth token request failed:', tokenResult.error || tokenResponse.status)
      return res.status(502).json({ error: 'We could not connect to the RSVP sheet. Please try again later.' })
    }

    const range = encodeURIComponent('RSVPs!A:H')
    const sheetUrl =
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(GOOGLE_SHEET_ID)}` +
      `/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`
    const sheetResponse = await fetch(sheetUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenResult.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [[
          new Date().toISOString(),
          name,
          email,
          attendance === 'yes' ? 'Attending' : 'Not attending',
          attendance === 'yes' ? guests : 0,
          note,
          'Website RSVP',
          prediction ? prediction[0].toUpperCase() + prediction.slice(1) : 'No prediction',
        ]],
      }),
    })
    const sheetResult = await sheetResponse.json()

    if (!sheetResponse.ok) {
      console.error('Google Sheets append failed:', sheetResult.error?.message || sheetResponse.status)
      return res.status(502).json({ error: 'We could not save your reply. Please try again later.' })
    }

    return res.status(200).json({ ok: true })
  } catch (error) {
    console.error('Unable to save RSVP to Google Sheets:', error)
    return res.status(500).json({ error: 'We could not save your reply. Please try again later.' })
  }
}
