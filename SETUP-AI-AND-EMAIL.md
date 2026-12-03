# Turning on the AI chat and consultation email

The site works without any keys (built-in answers; the form falls back to WhatsApp / email app).
To switch on the real features, add these in **Vercel → your project → Settings → Environment Variables**, then **Deployments → Redeploy**.

## 1. AI chat (OpenRouter, free)
1. Make an account at https://openrouter.ai and create a key at https://openrouter.ai/keys
2. Add `OPENROUTER_API_KEY` = your key.
3. Optional: `OPENROUTER_MODEL` = comma separated model ids ending in `:free`.
The AI only answers health and well-being questions (it is instructed to refuse everything else). If the key is missing or the AI is down, Sehat Buddy uses its built-in answers.

## 2. Consultation email (Resend, free)
1. Make an account at https://resend.com and create an API key.
2. Add `RESEND_API_KEY` and `CONSULT_TO_EMAIL` (where Izma Zahir's requests should arrive).
3. Without a verified domain, Resend only delivers to the email you signed up with, so the visitor's confirmation copy will not arrive. To email visitors too: Resend → Domains → add `abdulrahman.pk`, add the DNS records it shows, then set `CONSULT_FROM` = `SehatPlate <hello@abdulrahman.pk>`.
