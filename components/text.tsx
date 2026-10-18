import { Fragment } from 'react';
import { paragraphs } from '@/lib/helpers';

/** Text s řádky → řádky oddělené <br> (PHP nl2br) */
export function Nl2br({ text }: { text: string }) {
  const lines = text.split(/\r\n|\n|\r/);
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </>
  );
}

/** Jednoduchý převod textu na odstavce (prázdný řádek = nový odstavec) */
export function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {paragraphs(text).map((p, i) => (
        <p key={i}><Nl2br text={p} /></p>
      ))}
    </>
  );
}

/** Skrytý CSRF token pro formuláře */
export function CsrfField({ token }: { token: string }) {
  return <input type="hidden" name="_csrf" value={token} />;
}
