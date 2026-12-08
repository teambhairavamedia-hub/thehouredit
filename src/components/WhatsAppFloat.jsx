import WhatsAppIcon from '@/components/WhatsAppIcon';
import { whatsappLink } from '@/lib/whatsapp';

/**
 * The floating WhatsApp button, on every page of the site and the booking
 * flow. WhatsApp is the primary booking channel, so it stays one tap away.
 *
 * Brand colours rather than WhatsApp green: Stretch Limo with a Cloud Dancer
 * glyph, Scarlet on hover. A plain link, no client JavaScript.
 */
export default function WhatsAppFloat() {
  return (
    <a
      className="whatsapp-float"
      href={whatsappLink("Hi The Hour Edit, I'd like to know more.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with The Hour Edit on WhatsApp"
    >
      <WhatsAppIcon size={26} strokeWidth={1.6} />
    </a>
  );
}
