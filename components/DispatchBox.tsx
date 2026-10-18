import type { DispatchInfo } from '@/lib/shipping';
import { t } from '@/lib/texts';
import { czDate } from '@/lib/helpers';

/** Informační box o expedici jednou za 14 dní */
export default function DispatchBox({ dispatch, compact = false }: { dispatch: DispatchInfo; compact?: boolean }) {
  return (
    <div className={`dispatch-box ${compact ? 'compact' : ''}`}>
      <svg className="dispatch-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M8 14h3M13 14h3M8 17h3" /></svg>
      <div>
        <p className="dispatch-title">Posíláme jednou za {dispatch.interval} dní</p>
        {!compact && <p className="dispatch-note">{t('shop.dispatch_note')}</p>}
        <dl className="dispatch-dates">
          <div><dt>Objednejte do</dt><dd>{dispatch.deadline_text}</dd></div>
          <div><dt>Odesíláme</dt><dd>{dispatch.dispatch_text}</dd></div>
          <div><dt>Dorazí vám</dt><dd>{dispatch.delivery_text}</dd></div>
        </dl>
        {!compact && <p className="dispatch-next">Další termín odeslání: {czDate(dispatch.next_after)}. Osobní odběr ve sklepě kdykoli po domluvě.</p>}
      </div>
    </div>
  );
}
