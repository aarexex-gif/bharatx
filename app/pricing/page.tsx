"use client";

import { useState } from "react";
import { CheckoutBtn } from "@/components/widgets";
import { TIERS, priceLabel, gstNote } from "@/lib/plans";
import Link from "next/link";
import {
  EARNING_PLANS,
  compact,
  inr,
  isEligible,
  requirementRows,
  viewEarningFor,
  PAYOUT_PROTECTION_RULES,
  gstFor,
  totalWithGst,
  inrExact,
} from "@/lib/earning";

const numberInput = (value: string) => Math.max(0, Number(value) || 0);

function Progress({
  label,
  current,
  target,
  missing,
}: {
  label: string;
  current: number;
  target: number;
  missing: number;
}) {
  const percent = Math.min(100, Math.round((current / target) * 100));
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <span>
          {missing === 0 ? "✅" : "◯"} <b>{label}</b>
        </span>
        <span className="muted">
          {compact(current)} / {compact(target)} · {percent}%
          {missing > 0 ? ` · ${compact(missing)} more needed` : " · complete"}
        </span>
      </div>
      <div
        aria-label={`${label}: ${percent}% complete`}
        style={{
          height: 10,
          marginTop: 7,
          overflow: "hidden",
          borderRadius: 999,
          background: "var(--surface2)",
          border: "1px solid var(--border)",
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: "100%",
            borderRadius: 999,
            background: "linear-gradient(90deg,#f97316,#fbbf24)",
            transition: "width .35s cubic-bezier(.22,.61,.36,1)",
          }}
        />
      </div>
    </div>
  );
}

export default function Pricing() {
  const [views, setViews] = useState(2_000_000);
  const [followers, setFollowers] = useState(2_500);
  const [subscribers, setSubscribers] = useState(75);
  const [planId, setPlanId] = useState("premium");
  const [subPrice, setSubPrice] = useState(99);
  const [tips, setTips] = useState(0);
  const [billing, setBilling] = useState<"monthly"|"annual">("monthly");
  const [tab, setTab] = useState<"personal"|"teams"|"api">("personal");

  const plan = EARNING_PLANS.find((p) => p.id === planId) || EARNING_PLANS[1];
  const stats = { views, followers, subscribers };
  const rows = requirementRows(plan, stats);
  const eligible = isEligible(plan, stats);
  const missing = rows.filter((row) => row.missing > 0);

  const viewEarning = viewEarningFor(plan, views, eligible);
  const subscriberEarning = subscribers * subPrice * 0.9;
  const gross = viewEarning + subscriberEarning + tips;
  const spendTotal = totalWithGst(plan.spend); // base + 18% GST on top = what you actually pay
  const net = gross - spendTotal;
  const breakEvenViews =
    plan.spend === 0
      ? plan.requirements.views
      : Math.max(plan.requirements.views, Math.ceil((spendTotal / plan.rate) * 1_000_000));

  const exampleViews = Array.from(
    new Set([plan.requirements.views, 1_000_000, 5_000_000, 10_000_000].filter((v) => v >= plan.requirements.views)),
  ).sort((a, b) => a - b);

  return (
    <main className="wrap">
      <p className="pill">🇮🇳 India-first creator earning</p>
      <h1>Pricing &amp; Your Earning</h1>
      <p className="muted">
        Start free with starter reach and unlock earning at real creator scale — or choose Premium
        for a reach boost, faster unlock and higher rate. You only see <b>your spend, your eligibility and your earning</b>. Payments are
        demo until Razorpay launch.
      </p>

      <section className="monetize-hero">
        <div className="grok-tabs" role="tablist" aria-label="Pricing type">
          {(["personal","teams","api"] as const).map(t=>(<button key={t} role="tab" aria-selected={tab===t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t==="personal"?"Personal":t==="teams"?"Teams":"API"}</button>))}
        </div>
        <div className="monetize-head">
          <h2>{tab==="api"?"BharatAI API":tab==="teams"?"BharatX for Teams":"Monetize on BharatX"}</h2>
          {tab==="personal"&&<div className="billing-toggle" role="tablist" aria-label="Billing period">
            <button role="tab" aria-selected={billing==="monthly"} className={billing==="monthly"?"active":""} onClick={()=>setBilling("monthly")}>Monthly</button>
            <button role="tab" aria-selected={billing==="annual"} className={billing==="annual"?"active":""} onClick={()=>setBilling("annual")}>Annual</button>
          </div>}
        </div>
        {tab==="personal"&&<>
        <p className="muted">Grok/X Premium in India starts at ₹2,833/month (annual), Super ₹11,299, Ultra ₹22,599. BharatX offers the same power at Indian prices — GST breakup shown upfront, no hidden charges.</p>
        <div className="grok-tiers">
          {TIERS.map(t=>(
          <section key={t.id} className={"card grok-tier"+(t.popular?" tier-popular":"")}>
            {t.popular&&<span className="grok-pop">Most popular</span>}
            <h3>{t.name}</h3>
            <div className="price">{priceLabel(t,billing==="annual")}<span className="muted" style={{fontSize:15}}>/month{billing==="annual"&&t.base>0?" · billed yearly":""}</span></div>
            <p className="muted" style={{fontSize:13}}>{gstNote(t,billing==="annual")}{t.base>0?" · Cancel anytime":""}</p>
            {t.checkout?<CheckoutBtn plan={billing==="annual"?(t.checkoutYearly||t.checkout):t.checkout} label={t.cta} base={billing==="annual"?t.yearly:t.base}/>:<Link className="btn2 grok-cta" href="/login">{t.cta}</Link>}
            {t.everything&&<p className="muted" style={{marginTop:16}}>{t.everything}</p>}
            <div className="grok-usage">{t.usage}</div><p className="muted" style={{marginTop:0}}>{t.usageSub}</p>
            <p className="grok-feat-head">AI features</p>
            <ul className="tier-list">{t.ai.map(f=><li key={f}>{f}</li>)}</ul>
            <p className="grok-feat-head">BharatX features</p>
            <ul className="tier-list">{t.x.map(f=><li key={f}>{f}</li>)}</ul>
            <p className="grok-earn">💰 {t.earn}</p>
          </section>))}
        </div>
        <p className="muted" style={{fontSize:13}}>Prices are base + 18% GST on top, with the breakup on every card. Subscriptions auto-renew until cancelled; cancel anytime before renewal. AI usage and reach improve opportunity — views and earnings are not guaranteed. AI videos, cloud agents and code hosting are on the roadmap (Soon), not claimed live yet.</p>
        <section className="card" style={{marginTop:18}}><h3>Compare features across plans</h3>
          <div style={{overflowX:"auto"}}><table style={{minWidth:720}}><thead><tr><th>Feature</th>{TIERS.map(t=><th key={t.id}>{t.name}</th>)}</tr></thead>
          <tbody>{[["AI usage","Limited","Shared","4x Plus","15x Plus","50x Plus"],["BharatAI Chat","Limited","✓","✓","✓","✓"],["BharatAI Bot","—","—","✓","✓","✓"],["Deep Think priority","—","—","✓","✓","First"],["Image understanding","✓","✓","✓","✓","✓"],["Ad-free","—","—","✓","✓","✓"],["Reach boost","Starter","Starter","2×","4×","4× + priority"],["View earning rate","₹2,000/1M","₹2,000/1M","₹4,000/1M","₹6,000/1M","₹6,000/1M"],["API access","—","Preview","Preview","✓","✓"]].map(row=>(<tr key={row[0]}>{row.map((c,i)=><td key={i}>{i===0?<b>{c}</b>:c}</td>)}</tr>))}</tbody></table></div>
        </section></>}
        {tab==="teams"&&<div className="grok-teams">
          <section className="card grok-team-card">
            <div className="monetize-head"><h3>Teams</h3><span className="pill">Premium · Super · Ultra seats</span></div>
            <div className="price">₹352.82<span className="muted" style={{fontSize:15}}>/seat/month incl. GST</span></div>
            <p><b>Individual</b> <span className="muted">usage pool shared across products · Super seat ₹1,060.82, Ultra seat ₹2,948.82 incl. GST</span></p>
            <p><Link className="btn" href="/business">Get Teams</Link></p>
            <div className="grok-workspace"><p className="muted">Workspace · Your team · mix seat types</p>
            <p>👤 Creator lead <span className="pill">Ultra</span></p><p>👤 Editor <span className="pill">Super</span></p><p>👤 Support <span className="pill">Premium</span></p></div>
            <span className="pill">One bill · every seat, any tier</span>
            <p className="grok-feat-head">For teams that build together</p>
            <ul className="tier-list"><li>BharatAI Chat + Bot + Build</li><li>BharatAI API access</li><li>Team marketplace for rules, skills &amp; plugins (Soon)</li><li>Usage analytics &amp; centralised billing</li><li>Team-wide privacy settings</li><li>Mix and match seat types</li></ul>
          </section>
          <section className="card grok-team-card">
            <h3>Enterprise</h3><div className="price">Custom</div>
            <p><b>Shared</b> <span className="muted">usage pool across all team members</span></p>
            <p><Link className="btn" href="/business">Contact Sales</Link>{" "}<Link href="/developers">BharatAI for Enterprise →</Link></p>
            <div className="grok-workspace"><p className="muted">Organization controls</p>
            <p>SCIM seat management <span className="pill">Soon</span></p><p>Spend limits per group <span className="pill">on</span></p><p>Audit logs &amp; service accounts <span className="pill">Soon</span></p></div>
            <span className="pill">Invoice / PO billing</span>
            <p className="grok-feat-head">Everything in Teams, and:</p>
            <ul className="tier-list"><li>Invoice/PO billing (GST invoice)</li><li>Granular spend controls</li><li>Group-level settings &amp; spend limits</li><li>Custom rate limits &amp; volume pricing</li><li>Dedicated support &amp; data residency options</li><li>SSO/SAML/OIDC (Soon — honestly labelled)</li></ul>
          </section>
        </div>}
        {tab==="api"&&<section className="card">
          <h3>BharatAI Developer API</h3>
          <p className="muted">Models, context, per-token pricing and the API console — a clean docs page with honest BharatX launch prices.</p>
          <div className="statgrid">
            <div className="card"><span className="muted">BharatAI Flash</span><div className="price">₹40</div><span className="muted">/1M input tokens + GST · fast chat/code</span></div>
            <div className="card"><span className="muted">BharatAI Deep</span><div className="price">₹120</div><span className="muted">/1M input tokens + GST · reasoning</span></div>
            <div className="card"><span className="muted">Context</span><div className="price">1M</div><span className="muted">tokens long context</span></div>
          </div>
          <p style={{marginTop:16}}><Link className="btn" href="/developers">Developer Docs &amp; Models</Link>{" "}<Link className="btn2" href="/developers/console">API Console</Link></p>
          <p className="muted" style={{fontSize:13}}>The API is in preview — get waitlist/preview access from the keys console; billing starts at launch with a GST invoice.</p>
        </section>}
      </section>

      <div
        className="grid"
        style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,250px),1fr))", alignItems: "stretch" }}
      >
        {EARNING_PLANS.map((p) => (
          <section
            className="card"
            key={p.id}
            style={{
              display: "flex",
              flexDirection: "column",
              borderColor: p.id === "premium" ? "#f97316" : undefined,
              boxShadow: p.id === "premium" ? "0 18px 45px rgba(249,115,22,.16)" : undefined,
            }}
          >
            <p className="pill" style={{ alignSelf: "flex-start" }}>{p.badge}</p>
            <h2>{p.name}</h2>
            <div className="price">
              {inr(p.spend)}
              {p.spend > 0 && <span className="muted" style={{ fontSize: 16 }}>/month + GST</span>}
            </div>
            {p.spend > 0 && (
              <p className="muted" style={{ marginTop: 2 }}>
                {inr(p.spend)} + 18% GST ({inrExact(gstFor(p.spend))}) = <b>{inrExact(totalWithGst(p.spend))}/month total</b>
                <br />
                Yearly: {inr(p.yearlySpend)} + GST = <b>{inrExact(totalWithGst(p.yearlySpend))}/year total</b>
              </p>
            )}
            <p className="muted">{p.tagline}</p>

            <div
              style={{
                padding: 16,
                borderRadius: 16,
                background: "var(--surface2)",
                border: "1px solid var(--border)",
              }}
            >
              <b>{p.unlockLabel}</b>
              <p style={{ margin: "8px 0 0" }}>
                <b>{compact(p.requirements.views)} valid views</b> in 30 days
                <br />
                <b>{p.requirements.followers.toLocaleString("en-IN")}</b>{" "}
                verified followers
                <br />
                <b>{p.requirements.subscribers}</b> page subscribers
              </p>
              <p style={{ marginBottom: 0 }}>
                Then earn <b>{inr(p.rate)} per 1M valid views</b>
              </p>
            </div>

            <div style={{marginTop:14,padding:14,borderRadius:16,border:"1px solid var(--border)",background:p.id==="free"?"transparent":"linear-gradient(135deg,rgba(249,115,22,.14),rgba(251,191,36,.08))"}}>
              <b>🚀 {p.reachBoost}</b>
              <p className="muted" style={{margin:"6px 0 0"}}>{p.reachDetail}</p>
            </div>
            <ul style={{ paddingLeft: 20, lineHeight: 1.75 }}>
              {p.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
              <li>Creator subscriptions: <b>90% to you</b></li>
              <li>UPI tips: <b>100% to you in year one</b></li>
            </ul>

            <p className="muted">
              Net at eligibility threshold: view earning is{" "}
              <b>{inr((p.requirements.views / 1_000_000) * p.rate)} gross</b>
              {p.spend > 0 ? ` − ${inrExact(totalWithGst(p.spend))} plan incl. GST = ${inrExact((p.requirements.views / 1_000_000) * p.rate - totalWithGst(p.spend))} net` : " with no plan spend"}
              , before fees/taxes.
            </p>
            <div style={{ marginTop: "auto" }}>
              {p.spend > 0 ? <CheckoutBtn plan={p.id} /> : <span className="pill">No card needed to start</span>}
            </div>
          </section>
        ))}
      </div>

      <section className="card" style={{ marginTop: 20 }}>
        <h2>Compare your unlock path</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ minWidth: 680 }}>
            <thead>
              <tr>
                <th>Plan</th>
                <th>Unlock requirement</th>
                <th>Reach</th>
                <th>View rate</th>
                <th>Subscriptions</th>
                <th>Tips</th>
                <th>Best for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><b>Free</b><br />₹0/month</td>
                <td>5M views + 5,000 verified followers + 150 subscribers</td>
                <td>Starter reach</td>
                <td>₹2,000 / 1M</td>
                <td>90% to creator</td>
                <td>100% year one</td>
                <td>Growing creators</td>
              </tr>
              <tr>
                <td><b>Premium</b><br />₹299/month + 18% GST = ₹352.82 total</td>
                <td>2M views + 2,500 verified followers + 75 subscribers</td>
                <td><b>2× boost</b> + priority replies</td>
                <td>₹4,000 / 1M</td>
                <td>90% to creator</td>
                <td>100% year one</td>
                <td>Most creators</td>
              </tr>
              <tr>
                <td><b>Premium+</b><br />₹899/month + 18% GST = ₹1,060.82 total</td>
                <td>1M views + 1,000 verified followers + 25 subscribers</td>
                <td><b>4× boost</b> + trending priority + spotlight</td>
                <td>₹6,000 / 1M</td>
                <td>90% to creator</td>
                <td>100% year one</td>
                <td>Serious creators &amp; teams</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="muted">
          Fair design: Free stays free while you grow; paid plans buy stronger
          distribution, a lower unlock bar, higher rate and pro features. Reach boost improves
          distribution opportunity — it does not guarantee views, followers or earnings. No hidden
          deductions in the calculator.
        </p>
      </section>

      <section className="card" style={{ marginTop: 20 }}>
        <h2>Your Earning Calculator — fair &amp; transparent</h2>
        <p className="muted">
          Enter your real numbers. Premium reach boost can help good content reach eligibility faster,
          but views and followers are never guaranteed. View earning stays ₹0 until every unlock
          requirement for the selected plan is complete. This is an estimate, not a guarantee.
        </p>

        <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))" }}>
          <label>
            Your plan
            <select value={planId} onChange={(e) => setPlanId(e.target.value)}>
              {EARNING_PLANS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.spend > 0 ? `${inr(p.spend)} + GST = ${inrExact(totalWithGst(p.spend))}/month` : "₹0/month"} · {inr(p.rate)}/1M views
                </option>
              ))}
            </select>
          </label>
          <label>
            Valid views in 30 days
            <input type="number" min={0} value={views} onChange={(e) => setViews(numberInput(e.target.value))} />
          </label>
          <label>
            Verified followers
            <input type="number" min={0} value={followers} onChange={(e) => setFollowers(numberInput(e.target.value))} />
          </label>
          <label>
            Page subscribers
            <input type="number" min={0} value={subscribers} onChange={(e) => setSubscribers(numberInput(e.target.value))} />
          </label>
          <label>
            Subscriber price ₹/month
            <input type="number" min={0} value={subPrice} onChange={(e) => setSubPrice(numberInput(e.target.value))} />
          </label>
          <label>
            UPI tips this month ₹ (optional)
            <input type="number" min={0} value={tips} onChange={(e) => setTips(numberInput(e.target.value))} />
          </label>
        </div>

        <div
          style={{
            marginTop: 20,
            padding: 18,
            borderRadius: 18,
            border: `1px solid ${eligible ? "#22c55e" : "var(--border)"}`,
            background: "var(--surface2)",
          }}
        >
          <h3 style={{ marginTop: 0 }}>
            {eligible ? "🎉 Earning unlocked for this plan" : "🔓 Your unlock checklist"}
          </h3>
          {rows.map((row) => (
            <Progress key={row.key} label={row.label} current={row.current} target={row.target} missing={row.missing} />
          ))}
          <p className="muted">
            {eligible
              ? "All requirements are complete in this estimate. Original content and valid-view checks still apply before payout."
              : `Still needed: ${missing.map((row) => `${compact(row.missing)} ${row.label.toLowerCase()}`).join(" · ")}. View earning is ₹0 until the checklist is complete.`}
          </p>
        </div>

        <p className="muted">🚀 <b>{plan.reachBoost}:</b> {plan.reachDetail} Boost helps distribution; it does not guarantee views, followers, subscribers or payout.</p>
        <div className="statgrid" style={{ marginTop: 16 }}>
          <div className="card">
            <span className="muted">You spend</span>
            <div className="price">{inrExact(spendTotal)}</div>
            <span className="muted">
              per month{plan.spend > 0 ? ` (${inr(plan.spend)} + 18% GST ${inrExact(gstFor(plan.spend))})` : ""}
            </span>
          </div>
          <div className="card">
            <span className="muted">View earning</span>
            <div className="price">{inr(viewEarning)}</div>
            <span className="muted">
              {eligible ? `${compact(views)} views × ${inr(plan.rate)}/1M${plan.monthlyPayoutCap ? ` · Free program limit ${inr(plan.monthlyPayoutCap)}/month` : ""}` : "Locked until checklist completes"}
            </span>
          </div>
          <div className="card">
            <span className="muted">Subscriber earning</span>
            <div className="price">{inr(subscriberEarning)}</div>
            <span className="muted">
              {subscribers} × {inr(subPrice)} × 90% to you
            </span>
          </div>
          <div className="card">
            <span className="muted">Tips</span>
            <div className="price">{inr(tips)}</div>
            <span className="muted">100% to you in year one</span>
          </div>
          <div className="card">
            <span className="muted">Your net</span>
            <div className="price">{inr(net)}</div>
            <span className="muted">gross {inr(gross)} − spend {inrExact(spendTotal)} incl. GST</span>
          </div>
        </div>

        <p>
          <b>Break-even:</b>{" "}
          {plan.spend === 0
            ? "Free has no plan spend to recover; earning unlocks at 5M valid views + 5,000 verified followers + 150 page subscribers."
            : `${compact(breakEvenViews)} valid views covers your ${inrExact(spendTotal)} plan (incl. GST) at ${inr(plan.rate)}/1M, after verified-follower and subscriber requirements are also complete.`}
        </p>

        <h3>Worked view-earning examples — {plan.name}</h3>
        <p className="muted">
          Examples assume verified-follower and subscriber requirements are complete and count view earning only.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ minWidth: 560 }}>
            <thead>
              <tr>
                <th>Your valid views</th>
                <th>Gross view earning</th>
                <th>Minus plan incl. GST</th>
                <th>Your net</th>
              </tr>
            </thead>
            <tbody>
              {exampleViews.map((v) => {
                const exampleGross = viewEarningFor(plan, v, true);
                return (
                  <tr key={v}>
                    <td>{compact(v)}</td>
                    <td>{inr(exampleGross)}</td>
                    <td>−{inrExact(spendTotal)}</td>
                    <td><b>{inrExact(exampleGross - spendTotal)}</b></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <h3>How view payouts work</h3>
        <ul style={{ paddingLeft: 20, lineHeight: 1.75 }}>
          {PAYOUT_PROTECTION_RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className="muted">
          Fair rules: payout from ₹500 via UPI/bank, monthly. Payment-gateway fees and applicable
          taxes/TDS, if any, are deducted at payout and shown in your payout statement; this
          calculator is before those deductions. Only original content and valid views count.
          Fake/bot views, copied content, self-viewing rings and fraud = no payout. Rates and
          eligibility may change with notice; changes are not applied backwards to an already
          completed payout period. Creator Studio shows only your own progress, earning and payout
          status.
        </p>
      </section>
    </main>
  );
}
