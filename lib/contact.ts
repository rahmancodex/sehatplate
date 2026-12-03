/**
 * Where consultation requests go.
 * Put a WhatsApp number in international format without + or spaces (e.g. "923001234567")
 * and/or an email address. If both are empty, the buttons open WhatsApp / email and let
 * the visitor choose who to send the message to.
 */
export const CONTACT = { whatsapp: "", email: "", label: "Health consultation" };

export const waLink = (text: string) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
export const mailLink = (subject: string, body: string) => `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
