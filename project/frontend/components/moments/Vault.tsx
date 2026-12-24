'use client';

import { useState } from 'react';

const LIMIT = 5;

interface Ask {
  chain: string;
  slip: number;
  when: string;
}

/** Ask a sealed signer for a trade and see which rule answers. */
export function Vault() {
  const [ask, setAsk] = useState<Ask>({
    chain: 'BNB Chain',
    slip: 12,
    when: 'now',
  });
  const [sent, setSent] = useState<Ask | null>(null);
  const set = (part: Partial<Ask>) => {
    setAsk((a) => ({ ...a, ...part }));
    setSent(null);
  };

  const rules = [
    {
      name: 'Network',
      rule: 'BNB Chain only',
      ok: sent?.chain === 'BNB Chain',
    },
    {
      name: 'Slippage',
      rule: `${LIMIT}% at most`,
      ok: (sent?.slip ?? 0) <= LIMIT,
    },
    { name: 'Permission', rule: 'Until 1 March', ok: sent?.when === 'now' },
  ];
  const broken = sent ? rules.filter((r) => !r.ok) : [];
  const yes = sent && !broken.length;

  return (
    <div>
      <form
        className="ask"
        onSubmit={(e) => {
          e.preventDefault();
          setSent(ask);
        }}
      >
        <div>
          <label htmlFor="v-chain">Network</label>
          <select
            id="v-chain"
            value={ask.chain}
            onChange={(e) => set({ chain: e.target.value })}
          >
            <option>BNB Chain</option>
            <option>Ethereum</option>
          </select>
        </div>
        <div>
          <label htmlFor="v-slip">
            Slippage you accept: <span className="num">{ask.slip}%</span>
          </label>
          <input
            id="v-slip"
            type="range"
            min={1}
            max={20}
            value={ask.slip}
            onChange={(e) => set({ slip: Number(e.target.value) })}
          />
        </div>
        <div>
          <label htmlFor="v-when">When</label>
          <select
            id="v-when"
            value={ask.when}
            onChange={(e) => set({ when: e.target.value })}
          >
            <option value="now">Today</option>
            <option value="late">After 1 March</option>
          </select>
        </div>
        <button className="btn go">Ask for a signature</button>
      </form>

      <div className="rooms">
        <div>
          <h3>Our server</h3>
          <p className="quiet" style={{ marginTop: 10 }}>
            Carries the request. It holds a locked box and has no way to open
            it.
          </p>
        </div>
        <div className="vault">
          <h3>The sealed room</h3>
          <p style={{ marginTop: 10 }}>
            Opens the box, reads the owner’s rules, then signs or refuses.
          </p>
          <ul className="rules">
            {rules.map((r) => (
              <li key={r.name}>
                <span>
                  {r.name}: {r.rule}
                </span>
                {sent && (
                  <span className={r.ok ? 'ok' : 'bad'}>
                    {r.ok ? 'Pass' : 'Fail'}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>The network</h3>
          <p className="quiet" style={{ marginTop: 10 }}>
            {yes
              ? 'Received one signed trade. It never saw the key either.'
              : 'Nothing has arrived. Without a signature there is nothing to send.'}
          </p>
        </div>
      </div>

      <p className="answer" aria-live="polite">
        {!sent
          ? 'Go on, ask for something the owner would not allow.'
          : yes
            ? 'Signed. Inside every rule, so the owner stayed asleep.'
            : `Refused. ${broken.map((b) => b.name).join(' and ')} ${broken.length > 1 ? 'break' : 'breaks'} the owner’s rules, and there is nobody to argue with.`}
      </p>
      <p className="small quiet">
        A demonstration with example rules. No wallet, no money, no advice.
      </p>
    </div>
  );
}
