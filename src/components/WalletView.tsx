import { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { ArrowDownLeft, ArrowUpRight, Check, Coins, Crown } from 'lucide-react';
import type { Copy } from '../i18n';
import type { CoinPackage, CoinTransaction, Language, UserPublic, VipTier } from '../types';
import { VIP_TIERS } from '../lib/constants';
import { purchaseCoinPackage, upgradeVipTier } from '../lib/dataService';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

interface WalletViewProps {
  user: UserPublic;
  packages: CoinPackage[];
  copy: Copy;
  lang: Language;
}

export function WalletView({ user, packages, copy, lang }: WalletViewProps) {
  const [txs, setTxs] = useState<CoinTransaction[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'coinTransactions'), where('userId', '==', user.uid), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as CoinTransaction);
        list.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        setTxs(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'coinTransactions'),
    );
    return unsub;
  }, [user.uid]);

  const showNotice = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 3000);
  };

  const activePacks = packages.filter((p) => p.active);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-[#3B0764] via-[#5B21B6] to-[#7C3AED] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-violet-200 mb-1">{copy.coinBalance}</p>
          <div className="flex items-baseline gap-2.5">
            <Coins className="w-7 h-7 text-amber-300 self-center" />
            <span className="font-mono text-4xl sm:text-5xl font-bold tabular-nums tracking-tight">
              {user.coins.toLocaleString()}
            </span>
          </div>
          <p className="text-xs text-violet-200/90 mt-2">{copy.topUpNote}</p>
        </div>
        <div className="flex flex-col sm:items-end gap-1.5 border-t sm:border-t-0 pt-4 sm:pt-0 border-white/15">
          <span className="text-xs text-violet-200">{copy.vipTitle}</span>
          <span className="inline-flex items-center gap-1.5 font-display text-lg font-bold">
            <Crown className="w-5 h-5 text-amber-300" />
            {user.vipTier > 0
              ? VIP_TIERS.find((v) => v.tier === user.vipTier)?.[lang === 'hi' ? 'nameHi' : 'name']
              : lang === 'hi' ? 'स्टैंडर्ड' : 'Standard'}
          </span>
          <span className="text-xs font-mono text-violet-200 tabular-nums">{user.uniqueId}</span>
        </div>
      </section>

      {feedback && (
        <div className="rounded-2xl bg-violet-50 border border-violet-200 text-violet-900 px-4 py-3 text-sm font-medium">{feedback}</div>
      )}

      <section>
        <h2 className="font-display text-xl font-bold text-[#1E1433] mb-4">{copy.buyCoins}</h2>
        {activePacks.length === 0 ? (
          <div className="bg-white border border-[#E8E3F2] rounded-2xl p-6 text-sm text-[#6D5F8A]">
            {lang === 'hi' ? 'अभी कोई कॉइन पैक उपलब्ध नहीं है।' : 'No coin packages available yet. Ask an admin to seed starter packages.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activePacks.map((pkg) => (
              <div key={pkg.id} className={`bg-white rounded-2xl p-5 flex flex-col justify-between border ${pkg.popular ? 'border-violet-600 shadow-sm' : 'border-[#E8E3F2]'}`}>
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-[#5B4F73]">{lang === 'hi' ? pkg.titleHi : pkg.title}</span>
                    {pkg.popular && <span className="font-semibold text-violet-700">{lang === 'hi' ? 'लोकप्रिय' : 'Popular'}</span>}
                  </div>
                  <div className="flex items-baseline gap-1.5 mb-1">
                    <span className="font-mono text-2xl font-bold text-[#1E1433] tabular-nums">{pkg.coins.toLocaleString()}</span>
                    <span className="text-xs text-[#6D5F8A]">coins</span>
                  </div>
                  <p className="text-xs font-medium text-violet-700 mb-5 tabular-nums">+ {pkg.bonusCoins.toLocaleString()} {copy.bonus}</p>
                </div>
                <button
                  type="button"
                  disabled={busyId === pkg.id}
                  onClick={async () => {
                    setBusyId(pkg.id);
                    try {
                      await purchaseCoinPackage(user.uid, pkg);
                      showNotice(lang === 'hi' ? `${(pkg.coins + pkg.bonusCoins).toLocaleString()} कॉइन जुड़ गए!` : `Added ${(pkg.coins + pkg.bonusCoins).toLocaleString()} coins.`);
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className="w-full min-h-[42px] rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{busyId === pkg.id ? '...' : copy.buyNow}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{pkg.priceLabel}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display text-xl font-bold text-[#1E1433] mb-1">{copy.vipTitle}</h2>
        <p className="text-sm text-[#6D5F8A] mb-4">{copy.vipSubtitle}</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {VIP_TIERS.map((tier) => {
            const isCurrent = user.vipTier === tier.tier;
            return (
              <div key={tier.tier} className={`bg-white rounded-2xl p-6 flex flex-col justify-between border ${isCurrent ? 'border-violet-600 shadow-sm' : 'border-[#E8E3F2]'}`}>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`inline-flex items-center gap-1.5 font-display text-lg font-bold ${tier.badgeClass}`}>
                      <Crown className="w-5 h-5" />
                      {lang === 'hi' ? tier.nameHi : tier.name}
                    </span>
                    {isCurrent && <span className="text-xs font-semibold text-violet-700">{copy.activeVip}</span>}
                  </div>
                  <p className="font-mono text-2xl font-bold text-[#1E1433] tabular-nums mb-4">
                    {tier.cost.toLocaleString()} <span className="text-xs font-sans font-normal text-[#6D5F8A]">coins / {tier.days}d</span>
                  </p>
                  <ul className="space-y-2 mb-6">
                    {(lang === 'hi' ? tier.perksHi : tier.perksEn).map((perk) => (
                      <li key={perk} className="flex items-center gap-2 text-xs text-[#3B2E58]">
                        <Check className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  disabled={busyId === `vip_${tier.tier}` || isCurrent}
                  onClick={async () => {
                    setBusyId(`vip_${tier.tier}`);
                    try {
                      await upgradeVipTier(user.uid, tier.tier as Exclude<VipTier, 0>);
                      showNotice(lang === 'hi' ? `VIP टियर ${tier.tier} सक्रिय हुआ!` : `VIP Tier ${tier.tier} activated.`);
                    } catch (err) {
                      if (err instanceof Error && err.message === 'INSUFFICIENT_COINS') showNotice(copy.insufficientCoins);
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className={`w-full min-h-[42px] rounded-xl text-xs font-semibold cursor-pointer ${isCurrent ? 'bg-violet-50 text-violet-700 cursor-default' : 'bg-[#1E1433] hover:bg-violet-800 text-white'}`}
                >
                  {isCurrent ? copy.currentPlan : copy.upgradeVip}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-bold text-[#1E1433] mb-4">{copy.txHistory}</h2>
        <div className="bg-white border border-[#E8E3F2] rounded-2xl overflow-hidden divide-y divide-[#F1ECF9]">
          {txs.length === 0 ? (
            <p className="p-6 text-sm text-[#6D5F8A] text-center">{copy.noTransactions}</p>
          ) : (
            txs.map((tx) => {
              const positive = tx.amount >= 0;
              return (
                <div key={tx.id} className="px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${positive ? 'bg-violet-50 text-violet-700' : 'bg-slate-100 text-slate-600'}`}>
                      {positive ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1E1433] truncate">{tx.description}</p>
                      <p className="text-xs text-[#6D5F8A] truncate">{tx.counterpartyName} · <span className="capitalize">{tx.type.replace('_', ' ')}</span></p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`font-mono text-sm font-bold tabular-nums ${positive ? 'text-violet-700' : 'text-[#3B2E58]'}`}>
                      {positive ? `+${tx.amount}` : tx.amount}
                    </p>
                    <p className="font-mono text-[11px] text-[#6D5F8A] tabular-nums">Bal: {tx.balanceAfter.toLocaleString()}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
