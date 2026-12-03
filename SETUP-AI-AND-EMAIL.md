# Turning on the consultation email and the AI chat

The site works without any setup (built-in answers; the form falls back to the WhatsApp / email app).
To switch on the real features, add variables in **Vercel → your project → Settings → Environment Variables**, then **Deployments → ⋯ → Redeploy**. Never put keys in GitHub or in chat.

## 1. Consultation email (no account, no key, no domain)
1. Add `CONSULT_TO_EMAIL` = the inbox that should receive requests (Izma Zahir's address).
2. Redeploy, open the live site, and send ONE test request from the Consultation page.
3. FormSubmit emails that inbox an "Activate Form" message the first time. Open it and click the activation button, once. After that every request arrives in the inbox (check Spam the first time).
4. If the visitor typed an email, FormSubmit also sends them an automatic confirmation copy.

## 2. AI chat (OpenRouter, free)
1. Make an account at https://openrouter.ai and create a key at https://openrouter.ai/keys
2. Add `OPENROUTER_API_KEY` = your key. Optional: `OPENROUTER_MODEL` = comma separated model ids ending in `:free`.
3. Redeploy. The AI answers only health and well-being questions. If the key is missing or the AI is down, Sehat Buddy uses its built-in answers.
If a key was ever pasted in a chat, delete it at openrouter.ai/keys and make a new one.
