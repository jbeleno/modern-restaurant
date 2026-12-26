import type { Contact } from '../content/restaurant';
import styles from './Sample.module.css';

interface SampleProps {
  contact: Contact;
  /** Prefijo del enlace (`tel:`, `mailto:`). Un dato de ejemplo nunca se enlaza: podría ser de otra persona. */
  scheme?: 'tel:' | 'mailto:';
}

export function Sample({ contact, scheme }: SampleProps) {
  if (contact.sample) {
    return (
      <>
        {contact.value} <span className={styles.tag}>dato de ejemplo</span>
      </>
    );
  }
  return scheme ? (
    <a href={scheme + contact.value.replaceAll(' ', '')}>{contact.value}</a>
  ) : (
    contact.value
  );
}
