import { createServerFn } from '@tanstack/react-start';
import { rsvpSchema } from './wedding';
export const submitRSVP = createServerFn({ method: 'POST' }).inputValidator(rsvpSchema).handler(async ({ data }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const id = crypto.randomUUID();
  const { error } = await supabaseAdmin.from('wedding_rsvps').insert({ id, name: data.name, email: data.email, attending: data.attending, guests: data.guests, events: data.events, message: data.message });
  if (error) return { ok: false, id: '', notified: false };
  let notified = false;
  if (!data.trap) {
    const { notifyOwner } = await import('@lovable.dev/email-js');
    const result = await notifyOwner({ subject: 'New wedding RSVP — Harsh & Saakshi', text: `Name: ${data.name}\nEmail: ${data.email}\nAttending: ${data.attending ? 'Yes' : 'No'}\nGuests: ${data.guests}\nCelebrations: ${data.events.join(', ')}\nMessage: ${data.message}`, replyTo: data.email }, { apiKey: process.env['LOVABLE_API_KEY'], idempotencyKey: `wedding-rsvp-${id}` });
    notified = result.sent;
  }
  return { ok: true, id, notified };
});
