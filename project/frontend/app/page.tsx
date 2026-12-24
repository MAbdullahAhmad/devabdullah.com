import Image from 'next/image';
import Link from 'next/link';
import kiosk from '@/assets/s-kiosk.webp';
import inbox from '@/assets/s-inbox.webp';
import search from '@/assets/s-search.webp';
import { Machine } from '@/components/Machine';
import { Moment } from '@/components/Moment';
import { Pullback } from '@/components/Pullback';
import { Wall } from '@/components/Wall';
import { Car } from '@/components/moments/Car';
import { Drone } from '@/components/moments/Drone';
import { Race } from '@/components/moments/Race';
import { Room } from '@/components/moments/Room';
import { Route } from '@/components/moments/Route';
import { Terminal } from '@/components/moments/Terminal';
import { Vault } from '@/components/moments/Vault';
import { jobs } from '@/content/profile';

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>The demo is the easy part.</h1>
          <div className="hero-foot">
            <p className="lead">
              I’m Abdullah. I build what comes after it: the search that stays
              fast, the AI that knows when to stop, and the key nobody can
              steal.
            </p>
            <div className="row">
              <a className="btn go" href="#carrierscout">
                See what broke
              </a>
              <Link className="btn" href="/contact">
                Write to me
              </Link>
            </div>
          </div>
        </div>
        <Machine />
        <div className="wrap">
          <p className="small quiet" style={{ marginTop: 14 }}>
            A simulation of what I build around every product. The projects
            below are real.
          </p>
        </div>
      </section>

      <section className="sec" id="carrierscout">
        <div className="wrap">
          <Race />
          <div style={{ marginTop: 'clamp(48px,6vw,96px)' }}>
            <Moment
              duo
              id="carrierscout"
              title="One index. Four times faster."
              name="CarrierScout"
              what="freight carrier search"
            >
              <p>
                Brokers use it to find a truck in federal records before
                somebody else does. One filter was four times slower than the
                rest. The database was not tired. It was reading the right page
                from the wrong end.
              </p>
              <p>
                I gave that one question its own index. Now it costs about the
                same as asking nothing.
              </p>
            </Moment>
          </div>
          <div style={{ marginTop: 'clamp(48px,6vw,96px)' }}>
            <Pullback
              src={search}
              alt="CarrierScout search with the filter Inspected in 90 days switched on"
              caption="The filter that was slow, in place. Sample data."
              focus="38% 45%"
              from={2.3}
            />
          </div>
        </div>
      </section>

      <section className="sec dark" id="eigendots">
        <div className="wrap">
          <div className="split">
            <Moment
              id="eigendots"
              title="The AI never guesses the way."
              name="EigenDots"
              what="sales and messaging on nine channels"
            >
              <p>
                Ask a language model where a button is and it will answer with
                total confidence, about a button that does not exist. So I never
                ask it.
              </p>
              <p>
                It chooses where to go. A map written in code finds the shortest
                way there, and skips every door you are not allowed to open.
              </p>
            </Moment>
            <Route />
          </div>
          <div style={{ marginTop: 'clamp(64px,8vw,120px)' }}>
            <Pullback
              src={inbox}
              alt="EigenDots inbox: the AI answers a delivery question, then hands a price request to a person"
              caption="It knew the delivery times. It did not invent a discount. Sample data."
              focus="50% 62%"
              from={2}
            />
          </div>
        </div>
      </section>

      <section className="sec" id="htask">
        <div className="wrap">
          <div className="split flip">
            <Room />
            <Moment
              id="htask"
              title="The room isn’t ready. The photo says so."
              name="HTask"
              what="assistants for hotels"
            >
              <p>
                Housekeeping photographs each finished room. The system compares
                it with the hotel’s own list and marks the exact spot it is
                unhappy with. It never hides behind a score.
              </p>
              <p>
                Downstairs, a kiosk checks the guest in, in the guest’s
                language. It does the talking. Fixed steps do the booking.
              </p>
              <Image
                src={kiosk}
                alt="Hotel kiosk greeting a guest in English and Arabic"
                sizes="260px"
                style={{ width: 230, marginTop: 28 }}
              />
              <p className="small">The kiosk, with sample data.</p>
            </Moment>
          </div>
        </div>
      </section>

      <section className="sec mist" id="1016-visualizer">
        <div className="wrap">
          <div className="after" style={{ marginTop: 0, alignItems: 'end' }}>
            <h2>$9,130 for a hood. You’d want to see it first.</h2>
            <div className="stack">
              <p className="who" style={{ marginTop: 0 }}>
                1016 Visualizer, car configurator
              </p>
              <p className="quiet">
                Touch a panel to fit it. These are the product’s own render,
                outlines and list prices. The mark follows the hood on all 44
                car configurations.
              </p>
              <Link className="btn" href="/work/1016-visualizer">
                Read the 1016 Visualizer story
              </Link>
            </div>
          </div>
          <Car />
        </div>
      </section>

      <section className="sec dark" id="talosian">
        <div className="wrap">
          <div>
            <Moment
              duo
              id="talosian"
              title="The key never leaves the room."
              name="Talosian"
              what="digital asset automation"
            >
              <p>
                Most trading bots ask for your key and promise to behave. This
                one seals the key together with your rules. Only one isolated
                machine can open the box, and our own servers are not it.
              </p>
            </Moment>
          </div>
          <div style={{ marginTop: 'clamp(40px,5vw,72px)' }}>
            <Vault />
          </div>
        </div>
      </section>

      <section className="sec" id="eigenpipe">
        <div className="wrap split">
          <Moment
            id="eigenpipe"
            title="Every command, in plain sight."
            name="EigenPipe"
            what="AI-assisted engineering"
          >
            <p>
              AI writes better code when it can read the project and run the
              tests. The same access would let it read your SSH keys.
            </p>
            <p>
              So it gets one folder and a window. You see each command as it
              runs. Try the third one.
            </p>
          </Moment>
          <Terminal />
        </div>
      </section>

      <section className="sec" id="drone" style={{ paddingTop: 0 }}>
        <div className="wrap split flip">
          <Drone />
          <Moment
            id="object-following-drone"
            title="Keep the truck in the frame."
            name="Drone"
            what="computer vision and flight control"
          >
            <p>
              The picture is split into nine zones. Eight of them mean “move”.
              The middle one means “do nothing”, which is the hardest thing to
              teach a machine.
            </p>
            <p>
              It learned in a browser, where crashing is free. Then it flew.
            </p>
          </Moment>
        </div>
      </section>

      <section className="sec mist">
        <div className="wrap">
          <h2>More things that had to hold.</h2>
          <Wall
            only={[
              'HMC Holding',
              'A2 Properties',
              'Ryft configurator',
              'SRC Assistant',
              'IQMetric',
              'EigenCentral',
              'VIN inspection',
            ]}
          />
          <div className="row" style={{ marginTop: 56 }}>
            <Link className="btn go" href="/work">
              See all the work
            </Link>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <h2>Seven years of other people’s Mondays.</h2>
          <ol className="years">
            {jobs.map((j) => (
              <li key={j.from}>
                <span className="y num">{j.from}</span>
                <div>
                  <h3>
                    {j.title}, {j.company}
                  </h3>
                  <p className="body quiet" style={{ marginTop: 8 }}>
                    {j.line}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div className="row" style={{ marginTop: 36 }}>
            <Link className="btn" href="/resume">
              Read the résumé
            </Link>
            <Link className="btn" href="/about">
              More about me
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
